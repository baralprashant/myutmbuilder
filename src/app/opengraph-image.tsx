import { ImageResponse } from 'next/og';
import { siteConfig } from '@/lib/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = siteConfig.title;

export default function OpengraphImage() {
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
            fontSize: 68,
            fontWeight: 700,
            lineHeight: 1.15,
            marginTop: 24,
          }}
        >
          UTM links that survive your ad platform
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
          Correct macros for Meta, Google, TikTok and LinkedIn, plus a GA4
          channel check before you spend.
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 40,
            fontFamily: 'monospace',
            fontSize: 26,
            color: '#3b82f6',
          }}
        >
          utm_campaign=&#123;&#123;campaign.name&#125;&#125;
        </div>
      </div>
    ),
    size
  );
}
