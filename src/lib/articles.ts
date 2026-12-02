import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import {
  getActivePromotion,
  getProduct,
  listCategories,
  listProducts,
  type ApiProduct,
} from "./api";

// The API is a merch catalog, so products are mapped to articles and
// promotions to breaking news in this file.

export type Category = { slug: string; name: string };

export type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Paragraphs. The first one is the paywall teaser. */
  content: string[];
  image: { src: string; alt: string };
  category: Category;
  author: string;
  publishedAt: string; // ISO date
  tags: string[];
};

export type BreakingNews = { id: string; headline: string; summary: string };

export const SEARCH_RESULT_LIMIT = 5;
export const FEATURED_COUNT = 6;
export const TRENDING_COUNT = 4;

const AUTHORS = ["Maya Chen", "Jonas Weber", "Priya Natarajan", "Luca Romano"];

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Same id -> same author, so bylines don't change between requests.
function pickAuthor(id: string) {
  const sum = [...id].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AUTHORS[sum % AUTHORS.length];
}

function toArticle(product: ApiProduct): Article {
  const category = { slug: product.category, name: titleCase(product.category) };
  const price = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: product.currency,
  }).format(product.price / 100);

  return {
    id: product.id,
    slug: product.slug,
    title: product.name,
    excerpt: product.description,
    content: [
      product.description,
      `${product.name} is filed under ${category.name.toLowerCase()} and tagged ${product.tags.join(", ")}.`,
      `You can pick it up in the Vercel Swag Store for ${price}.`,
    ],
    image: { src: product.images[0], alt: product.name },
    category,
    author: pickAuthor(product.id),
    publishedAt: product.createdAt,
    tags: product.tags,
  };
}

const byNewest = (a: Article, b: Article) =>
  Date.parse(b.publishedAt) - Date.parse(a.publishedAt);

// Cached reads

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  const categories = await listCategories();
  return categories.map(({ slug, name }) => ({ slug, name }));
}

export async function getArticle(slug: string): Promise<Article | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles", `article:${slug}`);

  const product = await getProduct(slug);
  return product ? toArticle(product) : null;
}

export async function getAllArticleSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");

  const { items } = await listProducts({ limit: 100 });
  return items.map((item) => item.slug);
}

export async function getFeaturedArticles(
  count = FEATURED_COUNT,
): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");

  const { items: featured } = await listProducts({ featured: true, limit: count });
  let articles = featured.map(toArticle);

  // Fewer featured items than slots: fill up with other products.
  if (articles.length < count) {
    const { items } = await listProducts({ limit: count + featured.length });
    const seen = new Set(articles.map((a) => a.id));
    articles = [
      ...articles,
      ...items.filter((p) => !seen.has(p.id)).map(toArticle),
    ].slice(0, count);
  }
  return articles;
}

export async function getRecentArticles(limit = FEATURED_COUNT): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");

  const { items } = await listProducts({ limit: 100 });
  return items.map(toArticle).sort(byNewest).slice(0, limit);
}

export type SearchResult = { articles: Article[]; total: number };

export async function searchArticles(params: {
  query: string;
  category: string;
}): Promise<SearchResult> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");

  const { items, pagination } = await listProducts({
    search: params.query || undefined,
    category: params.category || undefined,
    limit: SEARCH_RESULT_LIMIT,
  });
  return {
    articles: items.map(toArticle),
    total: pagination?.total ?? items.length,
  };
}

// Request-time reads, never cached. Render these inside <Suspense>.

export async function getBreakingNews(): Promise<BreakingNews | null> {
  await connection();
  const promotion = await getActivePromotion({ cache: "no-store" });
  if (!promotion?.active) return null;
  return {
    id: promotion.id,
    headline: promotion.title,
    summary: promotion.description,
  };
}

export async function getTrendingArticles(
  excludeSlug: string,
  count = TRENDING_COUNT,
): Promise<Article[]> {
  await connection();
  const { items } = await listProducts({ limit: 100 }, { cache: "no-store" });
  const candidates = items.filter((item) => item.slug !== excludeSlug);

  // No popularity data in the API, so "trending" is just a shuffle.
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, count).map(toArticle);
}
