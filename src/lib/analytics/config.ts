/**
 * Analytics is entirely optional. With no measurement ID configured the GA4
 * script is never injected and every capture call is a no-op, so the app runs
 * identically without it.
 *
 * This module is deliberately free of the 'use client' directive so the root
 * layout, a server component, can read the ID without pulling in client code.
 */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export function isAnalyticsEnabled(): boolean {
  return Boolean(GA_MEASUREMENT_ID);
}
