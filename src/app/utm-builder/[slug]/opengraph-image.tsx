import { ImageResponse } from 'next/og';
import { PLATFORMS, type Platform } from '@/lib/platforms';
import { siteConfig } from '@/lib/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'UTM builder for your ad platform';

function slugFor(platform: Platform): string {
  return `${platform.id}-ads`;
}

export function generateStaticParams() {
  return PLATFORMS.map((platform) => ({ slug: slugFor(platform) }));
}

export default async function PlatformOpengraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const platform = PLATFORMS.find((candidate) => slugFor(candidate) === slug);
  const name = platform?.name ?? 'your ad platform';

  // The sample shows a real macro for the platform, which is the whole point
  // of the page being previewed.
  const sample =
    platform?.defaults.campaign ?? platform?.defaults.content ?? 'campaign_name';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: '#0a0a0a',
          color: '#fafafa',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, color: '#3b82f6', letterSpacing: 2 }}>
          {siteConfig.name}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.15,
            marginTop: 24,
          }}
        >
          UTM Builder for {name}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 30,
            color: '#a3a3a3',
            marginTop: 28,
            lineHeight: 1.4,
          }}
        >
          Correct macros, kept literal, plus a GA4 channel check before launch.
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 40,
            fontFamily: 'monospace',
            fontSize: 28,
            color: '#3b82f6',
          }}
        >
          utm_campaign={sample}
        </div>
      </div>
    ),
    size
  );
}
