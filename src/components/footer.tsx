import { cacheLife } from "next/cache";
import { SITE_NAME } from "@/lib/site";

export async function Footer() {
  // cached so new Date() doesn't make the footer dynamic
  "use cache";
  cacheLife("days");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t-4 border-double border-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          &copy; {year} {SITE_NAME}. All rights reserved.
        </p>
        <p>Gear, design and culture from the Vercel community.</p>
      </div>
    </footer>
  );
}
