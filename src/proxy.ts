import { NextResponse, type NextRequest } from "next/server";
import {
  PAYWALL_PREFIX,
  SUBSCRIBED_VALUE,
  SUBSCRIPTION_COOKIE,
} from "@/lib/subscription";

// Subscribers get /articles/[slug]. Everyone else is rewritten to
// /paywall/[slug], which never loads the full body. Direct requests to
// /paywall/* are redirected back to /articles/*.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith(`${PAYWALL_PREFIX}/`)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(PAYWALL_PREFIX, "/articles");
    return NextResponse.redirect(url);
  }

  const subscribed =
    request.cookies.get(SUBSCRIPTION_COOKIE)?.value === SUBSCRIBED_VALUE;
  if (subscribed) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = pathname.replace("/articles", PAYWALL_PREFIX);
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/articles/:slug", "/paywall/:slug"],
};
