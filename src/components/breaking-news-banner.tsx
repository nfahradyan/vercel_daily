import { getBreakingNews } from "@/lib/articles";

export async function BreakingNewsBanner() {
  const news = await getBreakingNews();
  if (!news) return null;

  return (
    <aside
      aria-label="Breaking news"
      className="flex flex-col gap-1 bg-breaking px-4 py-2.5 text-sm text-accent-foreground sm:flex-row sm:items-center sm:gap-4"
    >
      <span className="inline-flex w-fit items-center gap-2 border border-accent-foreground/60 px-2 py-0.5 text-xs font-bold uppercase tracking-widest">
        <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent-foreground" />
        Breaking
      </span>
      <p>
        <strong className="font-semibold">{news.headline}</strong>
        <span className="opacity-90"> &mdash; {news.summary}</span>
      </p>
    </aside>
  );
}

export function BreakingNewsBannerSkeleton() {
  return (
    <div
      aria-hidden
      className="h-10 animate-pulse bg-surface"
    />
  );
}
