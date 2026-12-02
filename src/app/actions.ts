"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SUBSCRIBED_VALUE,
  SUBSCRIPTION_COOKIE,
} from "@/lib/subscription";

// Go back to the page the user came from (same host only, no open redirect).
// We redirect instead of re-rendering so the proxy sees the new cookie.
async function getReturnPath() {
  const headerList = await headers();
  const referer = headerList.get("referer");
  const host = headerList.get("host");
  if (!referer || !host) return "/";
  try {
    const url = new URL(referer);
    return url.host === host ? `${url.pathname}${url.search}` : "/";
  } catch {
    return "/";
  }
}

export async function subscribe() {
  const cookieStore = await cookies();
  // No maxAge, so this is a session cookie.
  cookieStore.set(SUBSCRIPTION_COOKIE, SUBSCRIBED_VALUE, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  redirect(await getReturnPath());
}

export async function unsubscribe() {
  const cookieStore = await cookies();
  cookieStore.delete(SUBSCRIPTION_COOKIE);
  redirect(await getReturnPath());
}
