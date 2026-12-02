import { Suspense } from "react";
import {
  ArticleGrid,
  ArticleGridSkeleton,
} from "@/components/article-card";
import { getTrendingArticles, TRENDING_COUNT } from "@/lib/articles";

async function TrendingList({ excludeSlug }: { excludeSlug: string }) {
  const articles = await getTrendingArticles(excludeSlug);
  if (articles.length === 0) return null;
  return <ArticleGrid articles={articles} />;
}

export function TrendingArticles({ excludeSlug }: { excludeSlug: string }) {
  return (
    <section aria-labelledby="trending-heading" className="space-y-6">
      <h2
        id="trending-heading"
        className="border-b-2 border-foreground pb-2 font-serif text-2xl font-black tracking-tight"
      >
        Trending articles
      </h2>
      <Suspense fallback={<ArticleGridSkeleton count={TRENDING_COUNT} />}>
        <TrendingList excludeSlug={excludeSlug} />
      </Suspense>
    </section>
  );
}
