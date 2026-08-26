'use client';

/**
 * Analytics is entirely optional. With no key configured the posthog-js bundle
 * is never even downloaded, and every capture call is a no-op, so the app runs
 * identically without it.
 */
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com';

type PostHogClient = Awaited<typeof import('posthog-js')>['default'];

let client: PostHogClient | null = null;
let starting = false;

export function isAnalyticsEnabled(): boolean {
  return Boolean(KEY);
}

/**
 * Loads and initialises PostHog. The import is dynamic so the library stays
 * out of the main bundle for anyone who has not configured a key.
 */
export async function startAnalytics(): Promise<void> {
  if (!KEY || starting || client || typeof window === 'undefined') return;
  starting = true;

  try {
    const { default: posthog } = await import('posthog-js');

    posthog.init(KEY, {
      api_host: HOST,
      capture_pageview: true,
      capture_pageleave: true,
      persistence: 'localStorage',
      autocapture: false,
    });

    client = posthog;
  } catch {
    // A blocked or failed analytics load must never break the page.
    starting = false;
  }
}

/**
 * The events worth answering questions with: is bulk mode used at all, do
 * people reach for macros, and does the GA4 warning actually change behaviour.
 */
export type AnalyticsEvent =
  | { name: 'platform_selected'; platform: string }
  | { name: 'macro_inserted'; platform: string; token: string }
  | { name: 'ga4_suggestion_applied'; from: string; to: string }
  | { name: 'link_saved'; hasMacro: boolean; platform?: string }
  | { name: 'bulk_generated'; mode: 'matrix' | 'rows'; count: number }
  | { name: 'bulk_saved'; count: number }
  | { name: 'csv_exported'; source: 'history' | 'bulk'; count: number }
  | { name: 'url_pasted' };

export function capture(event: AnalyticsEvent): void {
  if (!client) return;

  const { name, ...properties } = event;
  client.capture(name, properties);
}
