import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg space-y-4 py-24 text-center">
      <p className="text-sm font-medium uppercase tracking-widest text-muted">404</p>
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="text-muted">
        The story you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex bg-accent px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-accent-foreground hover:opacity-90"
      >
        Back to the homepage
      </Link>
    </div>
  );
}
