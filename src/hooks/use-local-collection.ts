'use client';

import { useSyncExternalStore } from 'react';
import type { LocalCollection } from '@/lib/storage/local-store';

/**
 * Subscribes a component to a localStorage-backed collection, including writes
 * made by other tabs.
 */
export function useLocalCollection<T extends { id: string }>(
  collection: LocalCollection<T>
): T[] {
  return useSyncExternalStore(
    collection.subscribe,
    collection.getSnapshot,
    collection.getServerSnapshot
  );
}
