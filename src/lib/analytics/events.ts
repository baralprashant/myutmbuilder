'use client';

import { sendGAEvent } from '@next/third-parties/google';
import { GA_MEASUREMENT_ID } from './config';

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

/** GA4 accepts only strings and numbers as event parameter values. */
type EventParameters = Record<string, string | number>;

/**
 * GA4 reports read better when every parameter is snake_case, so the camelCase
 * keys the event union uses are converted on the way out.
 */
function toSnakeCase(key: string): string {
  return key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * Booleans are coerced inconsistently between gtag.js and the reporting API,
 * so they are sent as explicit strings. Optional properties that came through
 * as undefined are dropped rather than sent as the literal "undefined".
 */
function toEventParameters(properties: Record<string, unknown>): EventParameters {
  const parameters: EventParameters = {};

  for (const [key, value] of Object.entries(properties)) {
    if (value === undefined || value === null) continue;
    parameters[toSnakeCase(key)] =
      typeof value === 'boolean' ? String(value) : (value as string | number);
  }

  return parameters;
}

export function capture(event: AnalyticsEvent): void {
  if (!GA_MEASUREMENT_ID) return;

  const { name, ...properties } = event;
  sendGAEvent('event', name, toEventParameters(properties));
}
