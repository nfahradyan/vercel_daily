import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleHeader } from "@/components/article-header";
import { isSubscribed } from "@/components/subscription-status";
import { SubscribeCta } from "@/components/subscribe-cta";
import { TrendingArticles } from "@/components/trending-articles";
import {
  buildArticleMetadata,
  generateArticleStaticParams,
  requireArticle,
} from "@/lib/article-page";
import type { Article } from "@/lib/articles";

export const generateStaticParams = generateArticleStaticParams;

export async function generateMetadata({
  params,
}: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return buildArticleMetadata(slug);
}

// Subscribers only (see proxy.ts). The cookie is checked again in ArticleBody
// in case the proxy doesn't run.
export default function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleView params={params} />
    </Suspense>
  );
}

async function ArticleView({ params }: Pick<PageProps<"/articles/[slug]">, "params">) {
  const { slug } = await params;
  const article = await requireArticle(slug);

  return (
    <article className="mx-auto max-w-4xl space-y-12 py-8 sm:py-12">
      <ArticleHeader article={article} />
      <Suspense fallback={<BodySkeleton />}>
        <ArticleBody article={article} />
      </Suspense>
      <TrendingArticles excludeSlug={article.slug} />
    </article>
  );
}

async function ArticleBody({ article }: { article: Article }) {
  if (!(await isSubscribed())) {
    return (
      <div className="space-y-8">
        <p className="text-lg leading-8">{article.content[0]}</p>
        <SubscribeCta title={article.title} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-prose space-y-6 text-lg leading-8">
      {article.content.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}

function BodySkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-prose space-y-4">
      {[100, 95, 100, 80, 90].map((width, i) => (
        <div
          key={i}
          style={{ width: `${width}%` }}
          className="h-5 animate-pulse rounded bg-surface"
        />
      ))}
    </div>
  );
}

function ArticleSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-4xl space-y-6 py-12">
      <div className="h-4 w-24 animate-pulse rounded bg-surface" />
      <div className="h-12 w-3/4 animate-pulse rounded bg-surface" />
      <div className="aspect-[16/9] animate-pulse bg-surface" />
      <BodySkeleton />
    </div>
  );
}
