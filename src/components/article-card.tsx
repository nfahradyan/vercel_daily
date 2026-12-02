import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/articles";

export function ArticleCard({
  article,
  priority = false,
}: {
  article: Article;
  priority?: boolean;
}) {
  return (
    <article className="group relative flex w-full flex-col border-t-2 border-foreground pt-3">
      <div className="relative aspect-[3/2] overflow-hidden bg-surface">
        <Image
          src={article.image.src}
          alt={article.image.alt}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 pt-3">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted">
          <span className="font-bold text-accent">
            {article.category.name}
          </span>
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
        </div>
        <h3 className="font-serif text-xl font-bold leading-snug group-hover:underline">
          {/* after: pseudo-element stretches the link over the whole card */}
          <Link
            href={`/articles/${article.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm text-muted">{article.excerpt}</p>
      </div>
    </article>
  );
}

export function ArticleGrid({
  articles,
  priorityCount = 0,
}: {
  articles: Article[];
  priorityCount?: number;
}) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((article, index) => (
        <li key={article.id} className="flex">
          <ArticleCard article={article} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

export function ArticleGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <li
          key={i}
          className="overflow-hidden border-t-2 border-border"
        >
          <div className="aspect-[4/3] animate-pulse bg-surface" />
          <div className="space-y-3 pt-3">
            <div className="h-3 w-1/2 animate-pulse rounded bg-surface" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-surface" />
            <div className="h-3 w-full animate-pulse rounded bg-surface" />
          </div>
        </li>
      ))}
    </ul>
  );
}
