'use client';

import { useEffect } from 'react';
import { startAnalytics } from '@/lib/analytics/events';

/**
 * Starts analytics after hydration. Renders nothing and does nothing at all
 * when no key is configured.
 */
export function AnalyticsProvider() {
  useEffect(() => {
    startAnalytics();
  }, []);

  return null;
}
