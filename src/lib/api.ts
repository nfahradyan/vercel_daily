import "server-only";

// Thin client for the Swag Store API. Article mapping lives in articles.ts.

export type ApiProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number; // cents
  currency: string;
  category: string; // category slug
  images: string[];
  tags: string[];
  featured: boolean;
  createdAt: string;
};

export type ApiCategory = {
  slug: string;
  name: string;
  productCount: number;
};

export type ApiPromotion = {
  id: string;
  title: string;
  description: string;
  discountPercent: number;
  code: string;
  active: boolean;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

type Envelope<T> = {
  success: boolean;
  data: T;
  meta?: { pagination?: Pagination };
  error?: { code: string; message: string };
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getConfig() {
  const baseUrl = process.env.SWAG_API_BASE_URL;
  const token = process.env.SWAG_API_BYPASS_TOKEN;
  if (!baseUrl || !token) {
    throw new Error(
      "Missing SWAG_API_BASE_URL or SWAG_API_BYPASS_TOKEN. Copy .env.example to .env.local.",
    );
  }
  return { baseUrl: baseUrl.replace(/\/$/, ""), token };
}

type Query = Record<string, string | number | boolean | undefined>;

async function request<T>(
  path: string,
  query: Query = {},
  init: Pick<RequestInit, "cache"> = {},
): Promise<Envelope<T>> {
  const { baseUrl, token } = getConfig();
  const url = new URL(`${baseUrl}${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }

  const res = await fetch(url, {
    headers: { "x-vercel-protection-bypass": token, accept: "application/json" },
    ...init,
  });

  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as Envelope<unknown>;
      if (body.error?.message) message = body.error.message;
    } catch {
      // body wasn't JSON
    }
    throw new ApiError(`API request failed for ${path}: ${message}`, res.status);
  }

  return (await res.json()) as Envelope<T>;
}

export type ListProductsParams = {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  featured?: boolean;
};

export async function listProducts(
  params: ListProductsParams = {},
  init?: Pick<RequestInit, "cache">,
) {
  const body = await request<ApiProduct[]>("/products", params, init);
  return { items: body.data, pagination: body.meta?.pagination };
}

export async function getProduct(slug: string) {
  try {
    const body = await request<ApiProduct>(`/products/${encodeURIComponent(slug)}`);
    return body.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function listCategories() {
  return (await request<ApiCategory[]>("/categories")).data;
}

export async function getActivePromotion(init?: Pick<RequestInit, "cache">) {
  return (await request<ApiPromotion | null>("/promotions", {}, init)).data;
}
