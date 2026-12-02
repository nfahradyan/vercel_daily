import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getAllArticleSlugs, getArticle, type Article } from "@/lib/articles";

// Dedupes within one request (generateMetadata + page).
export const loadArticle = cache(getArticle);

export async function generateArticleStaticParams() {
  const slugs = await getAllArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function requireArticle(slug: string): Promise<Article> {
  const article = await loadArticle(slug);
  if (!article) notFound();
  return article;
}

// Shared by both views. Canonical is /articles/[slug] and only the excerpt is
// used, so nothing from the paywalled body ends up in metadata.
export async function buildArticleMetadata(slug: string): Promise<Metadata> {
  const article = await loadArticle(slug);
  if (!article) return { title: "Article not found" };

  const url = `/articles/${article.slug}`;
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: url },
    authors: [{ name: article.author }],
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      authors: [article.author],
      section: article.category.name,
      tags: article.tags,
      images: [{ url: article.image.src, alt: article.image.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.image.src],
    },
  };
}
