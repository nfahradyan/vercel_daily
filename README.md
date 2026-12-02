# Vercel Daily

News site built with Next.js 16 (App Router, Cache Components, Server Actions, `proxy.ts`).

## Setup

```bash
cp .env.example .env.local   # add SWAG_API_BYPASS_TOKEN
npm install
npm run dev
```

| Variable | Purpose |
| --- | --- |
| `SWAG_API_BASE_URL` | API base URL |
| `SWAG_API_BYPASS_TOKEN` | Sent as `x-vercel-protection-bypass`, server-side only |
| `NEXT_PUBLIC_SITE_URL` | Optional, overrides `metadataBase` |