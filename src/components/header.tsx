import Link from "next/link";
import { Suspense } from "react";
import {
  SubscriptionStatus,
  SubscriptionStatusFallback,
} from "@/components/subscription-status";
import { SITE_NAME } from "@/lib/site";

const links = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
] as const;

export function Header() {
  return (
    <header className="border-b-4 border-double border-foreground bg-background">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto] items-center gap-y-3 px-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:px-6 sm:py-5">
        <Link
          href="/"
          className="col-span-2 row-start-1 text-center font-serif text-3xl font-black tracking-tight sm:col-span-1 sm:col-start-2 sm:text-4xl"
        >
          {SITE_NAME}
        </Link>

        <nav
          aria-label="Primary"
          className="col-start-1 row-start-2 sm:row-start-1"
        >
          <ul className="flex items-center gap-5 text-sm font-medium uppercase tracking-widest">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="border-b-2 border-transparent pb-0.5 hover:border-accent"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-start-2 row-start-2 justify-self-end sm:col-start-3 sm:row-start-1">
          <Suspense fallback={<SubscriptionStatusFallback />}>
            <SubscriptionStatus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
