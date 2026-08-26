import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Saved links live in the browser, so these pages have nothing to index.
      disallow: ['/history', '/presets'],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
