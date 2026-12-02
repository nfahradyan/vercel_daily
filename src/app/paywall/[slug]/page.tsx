import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleHeader } from "@/components/article-header";
import { SubscribeCta } from "@/components/subscribe-cta";
import { TrendingArticles } from "@/components/trending-articles";
import {
  buildArticleMetadata,
  generateArticleStaticParams,
  requireArticle,
} from "@/lib/article-page";

export const generateStaticParams = generateArticleStaticParams;

export async function generateMetadata({
  params,
}: PageProps<"/paywall/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return buildArticleMetadata(slug);
}

// Rewrite target for non-subscribers (see proxy.ts). Only the first paragraph
// is rendered.
export default function PaywallPage({ params }: PageProps<"/paywall/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" aria-hidden />}>
      <Paywalled params={params} />
    </Suspense>
  );
}

async function Paywalled({
  params,
}: Pick<PageProps<"/paywall/[slug]">, "params">) {
  const { slug } = await params;
  const article = await requireArticle(slug);
  const [teaser] = article.content;

  return (
    <article className="mx-auto max-w-4xl space-y-10 py-8 sm:py-12">
      <ArticleHeader article={article} />

      <div className="relative mx-auto max-w-prose">
        <p className="text-lg leading-8">{teaser}</p>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -bottom-6 h-16 bg-gradient-to-t from-background to-transparent"
        />
      </div>

      <SubscribeCta title={article.title} />
      <TrendingArticles excludeSlug={article.slug} />
    </article>
  );
}
