# UTMmacro

A UTM link builder for paid media. It keeps ad platform macros literal so Meta,
Google and TikTok can actually substitute them, and it tells you which GA4
default channel your traffic will land in before you spend anything.

## Why it exists

Most UTM builders run values through `URLSearchParams`, which turns
`{{campaign.name}}` into `%7B%7Bcampaign.name%7D%7D`. No ad platform substitutes
that. This one assembles the query string so recognised macros survive as
literal text, while everything else is encoded normally.

It also preserves case for TikTok, whose macros are uppercase, and warns when a
`utm_medium` such as `newsletter` would land in GA4's Unassigned bucket.

## Features

- Per-platform builders for Meta, Google Ads, TikTok and LinkedIn, with macro
  tables transcribed from each platform's own documentation
- GA4 default channel validation with one-click fixes
- Bulk generation: every combination from lists, or row by row, capped at 1,000
- CSV export, with spreadsheet formula injection neutralised
- Saved links and presets, stored in the browser with no account needed
- Light and dark themes

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in NEXT_PUBLIC_SITE_URL
npm run dev
```

The free tier runs entirely in the browser, so no database is needed to develop
or run the app.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Vitest suite |
| `npm run lint` | ESLint |
| `npm run db:push` | Sync the Drizzle schema to Postgres |
| `npm run db:generate` | Generate a migration from the schema |

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | In production | Canonical URLs, Open Graph tags, sitemap |
| `DATABASE_URL` | Only for cloud sync | Neon Postgres connection string |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | No | Google Analytics 4 measurement ID. Blank disables it and the gtag script is never injected |

## Tech

Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Zod 4, and Drizzle
ORM with Neon for the cloud sync tier. UI primitives are hand written, with no
component library dependency.
