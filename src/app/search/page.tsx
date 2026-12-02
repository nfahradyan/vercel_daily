import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ArticleGrid,
  ArticleGridSkeleton,
} from "@/components/article-card";
import { SearchForm } from "@/components/search-form";
import {
  getCategories,
  getRecentArticles,
  searchArticles,
  SEARCH_RESULT_LIMIT,
} from "@/lib/articles";

export const metadata: Metadata = {
  title: "Search",
  description: "Search Vercel Daily articles by keyword and category.",
  alternates: { canonical: "/search" },
  openGraph: {
    title: "Search Vercel Daily",
    description: "Search Vercel Daily articles by keyword and category.",
    url: "/search",
  },
};

type SearchParams = Awaited<PageProps<"/search">["searchParams"]>;

const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="space-y-8 py-8 sm:py-12">
      <header className="space-y-2">
        <h1 className="font-serif text-4xl font-black tracking-tight sm:text-5xl">
          Search articles
        </h1>
        <p className="text-muted">
          Find stories by keyword, or narrow them down by category.
        </p>
      </header>

      {/* searchParams is dynamic, so it has to sit inside Suspense */}
      <Suspense fallback={<SearchFallback />}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const categories = await getCategories();

  const query = first(params.q).trim().slice(0, 100);
  const requested = first(params.category);
  // only accept known categories
  const category = categories.some((c) => c.slug === requested) ? requested : "";

  return (
    <>
      <SearchForm query={query} category={category} categories={categories} />
      <Suspense
        key={`${query}|${category}`}
        fallback={<ResultsFallback />}
      >
        <SearchResults query={query} category={category} categories={categories} />
      </Suspense>
    </>
  );
}

async function SearchResults({
  query,
  category,
  categories,
}: {
  query: string;
  category: string;
  categories: { slug: string; name: string }[];
}) {
  const isSearch = query !== "" || category !== "";
  const { articles, total } = isSearch
    ? await searchArticles({ query, category })
    : { articles: await getRecentArticles(), total: 0 };

  const categoryName = categories.find((c) => c.slug === category)?.name;

  if (articles.length === 0) {
    return (
      <div
        role="status"
        className="border-y-2 border-dashed border-border px-6 py-16 text-center"
      >
        <h2 className="font-serif text-2xl font-bold">No articles found</h2>
        <p className="mt-2 text-muted">
          Nothing matched
          {query && <> &ldquo;{query}&rdquo;</>}
          {categoryName && <> in {categoryName}</>}. Try a different keyword or
          category.
        </p>
      </div>
    );
  }

  return (
    <section aria-labelledby="results-heading" className="space-y-6">
      <h2 id="results-heading" className="border-b-2 border-foreground pb-2 font-serif text-xl font-bold">
        {isSearch ? (
          <>
            {total > articles.length
              ? `Showing the top ${SEARCH_RESULT_LIMIT} of ${total} results`
              : `${total} ${total === 1 ? "result" : "results"}`}
            {query && <> for &ldquo;{query}&rdquo;</>}
            {categoryName && <> in {categoryName}</>}
          </>
        ) : (
          "Recent articles"
        )}
      </h2>
      <ArticleGrid articles={articles} />
    </section>
  );
}

function ResultsFallback() {
  return (
    <div role="status" aria-label="Loading results" className="space-y-6">
      <div className="h-6 w-56 animate-pulse rounded bg-surface" />
      <ArticleGridSkeleton count={SEARCH_RESULT_LIMIT} />
    </div>
  );
}

function SearchFallback() {
  return (
    <div aria-hidden className="space-y-8">
      <div className="h-11 animate-pulse bg-surface" />
      <ArticleGridSkeleton count={SEARCH_RESULT_LIMIT} />
    </div>
  );
}
