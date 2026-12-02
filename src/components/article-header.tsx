import Image from "next/image";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/articles";

export function ArticleHeader({ article }: { article: Article }) {
  return (
    <header className="space-y-6">
      <div className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">
          {article.category.name}
        </p>
        <h1 className="font-serif text-4xl font-black leading-tight tracking-tight sm:text-6xl">
          {article.title}
        </h1>
        <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
          <span>
            By <span className="font-medium text-foreground">{article.author}</span>
          </span>
          <span aria-hidden>&middot;</span>
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
        </p>
      </div>
      <div className="relative aspect-[16/9] overflow-hidden bg-surface">
        <Image
          src={article.image.src}
          alt={article.image.alt}
          fill
          priority
          sizes="(min-width: 896px) 896px, 100vw"
          className="object-cover"
        />
      </div>
    </header>
  );
}
