/**
 * Shapes persisted in localStorage for the free tier.
 *
 * These deliberately mirror the Drizzle tables in src/db/schema.ts so that the
 * cloud-sync tier can import a local collection without a translation layer,
 * with one difference: timestamps are ISO strings, because JSON has no Date.
 */

export interface SavedLink {
  id: string;
  baseUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmId?: string;
  utmTerm?: string;
  utmContent?: string;
  fullUrl: string;
  label?: string;
  createdAt: string;
}

export interface SavedPreset {
  id: string;
  name: string;
  description?: string;
  defaultSource?: string;
  defaultMedium?: string;
  defaultCampaign?: string;
  defaultId?: string;
  defaultTerm?: string;
  defaultContent?: string;
  createdAt: string;
  updatedAt: string;
}

export type WriteResult =
  | { ok: true }
  | { ok: false; reason: 'quota' | 'unavailable' | 'unknown' };
