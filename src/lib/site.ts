/**
 * Single source of truth for anything that changes when the domain does.
 *
 * NEXT_PUBLIC_SITE_URL must be set in production, otherwise Open Graph tags,
 * canonical URLs and the sitemap all point at localhost.
 */
export const siteConfig = {
  name: 'UTMmacro',
  title: 'UTM Builder for Meta, Google, TikTok and LinkedIn Ads',
  description:
    'Build campaign URLs with the right dynamic macros for each ad platform, and see which GA4 channel your traffic will land in before you spend a cent.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
} as const;

/** Absolute URL for a path, used for canonicals and the sitemap. */
export function absoluteUrl(path: string): string {
  const base = siteConfig.url.replace(/\/$/, '');
  return path === '/' ? base : `${base}${path}`;
}
