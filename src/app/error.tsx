"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="mx-auto max-w-lg space-y-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="text-muted">
        We could not load this page. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-accent-foreground hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}
