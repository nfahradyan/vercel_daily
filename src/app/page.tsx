import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArticleGrid,
  ArticleGridSkeleton,
} from "@/components/article-card";
import {
  BreakingNewsBanner,
  BreakingNewsBannerSkeleton,
} from "@/components/breaking-news-banner";
import { getFeaturedArticles } from "@/lib/articles";
import { formatDate } from "@/lib/format";
import { SITE_DESCRIPTION } from "@/lib/site";

export const metadata: Metadata = {
  title: "Home",
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Vercel Daily - Gear, design and culture",
    description: SITE_DESCRIPTION,
    url: "/",
  },
};

export default function HomePage() {
  return (
    <div className="space-y-12 pb-8 sm:pb-12">
      {/* full-bleed breaking news bar */}
      <div className="-mx-4 sm:-mx-6">
        <Suspense fallback={<BreakingNewsBannerSkeleton />}>
          <BreakingNewsBanner />
        </Suspense>
      </div>

      <Suspense fallback={<HeroSkeleton />}>
        <HomeContent />
      </Suspense>
    </div>
  );
}

async function HomeContent() {
  const articles = await getFeaturedArticles();
  const [lead] = articles;

  return (
    <>
      {lead && (
        <section
          aria-labelledby="hero-heading"
          className="relative isolate overflow-hidden bg-foreground text-background"
        >
          <Image
            src={lead.image.src}
            alt={lead.image.alt}
            fill
            priority
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="-z-10 object-cover opacity-45"
          />
          <div className="flex min-h-[28rem] flex-col justify-end gap-4 p-6 sm:min-h-[34rem] sm:p-12 lg:max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-background/80">
              Lead story &middot; {lead.category.name}
            </p>
            <h1
              id="hero-heading"
              className="font-serif text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl"
            >
              {lead.title}
            </h1>
            <p className="max-w-prose text-lg opacity-90">{lead.excerpt}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href={`/articles/${lead.slug}`}
                className="bg-background px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-foreground hover:opacity-90"
              >
                Read the story
              </Link>
              <time
                dateTime={lead.publishedAt}
                className="text-sm opacity-80"
              >
                {formatDate(lead.publishedAt)}
              </time>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="featured-heading" className="space-y-6">
        <div className="flex items-end justify-between border-b-2 border-foreground pb-2">
          <h2
            id="featured-heading"
            className="font-serif text-3xl font-black tracking-tight"
          >
            Featured articles
          </h2>
          <Link
            href="/search"
            className="text-xs font-bold uppercase tracking-widest text-accent hover:underline"
          >
            Browse all &rarr;
          </Link>
        </div>
        <ArticleGrid articles={articles} />
      </section>
    </>
  );
}

function HeroSkeleton() {
  return (
    <div className="space-y-12" aria-hidden>
      <div className="min-h-[28rem] animate-pulse bg-surface sm:min-h-[34rem]" />
      <ArticleGridSkeleton />
    </div>
  );
}
