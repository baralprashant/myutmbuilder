import type { MetadataRoute } from 'next';
import { PLATFORMS } from '@/lib/platforms';
import { absoluteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const platformPages = PLATFORMS.map((platform) => ({
    url: absoluteUrl(`/utm-builder/${platform.id}-ads`),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/bulk'), changeFrequency: 'monthly', priority: 0.7 },
    ...platformPages,
    { url: absoluteUrl('/pricing'), changeFrequency: 'monthly', priority: 0.5 },
    { url: absoluteUrl('/privacy'), changeFrequency: 'yearly', priority: 0.2 },
    { url: absoluteUrl('/terms'), changeFrequency: 'yearly', priority: 0.2 },
  ];
}
