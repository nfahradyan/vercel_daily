// Base URL for metadataBase: env override, then Vercel prod URL, then localhost.
export function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const SITE_NAME = "Vercel Daily";
export const SITE_DESCRIPTION =
  "Vercel Daily is a news publication covering gear, design and culture from the world of Vercel and its community.";
