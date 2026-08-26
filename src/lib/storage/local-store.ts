import type { WriteResult } from './types';

/**
 * A versioned, SSR-safe collection stored in localStorage.
 *
 * Two details matter:
 *
 * 1. `getSnapshot` must return a referentially stable value between writes, or
 *    useSyncExternalStore re-renders forever. The parsed array is therefore
 *    cached and only invalidated on an actual change.
 * 2. Storage can be unavailable (private mode, disabled cookies) or full. Every
 *    read degrades to an empty collection and every write reports failure
 *    instead of throwing.
 */

const SCHEMA_VERSION = 1;

interface Envelope<T> {
  version: number;
  items: T[];
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export class LocalCollection<T extends { id: string }> {
  private readonly key: string;
  private cache: T[] | null = null;
  private listeners = new Set<() => void>();
  private crossTabBound = false;

  constructor(name: string) {
    this.key = `utmmacro.${name}.v${SCHEMA_VERSION}`;
  }

  /** Stable snapshot for useSyncExternalStore. */
  getSnapshot = (): T[] => {
    if (this.cache === null) {
      this.cache = this.read();
    }
    return this.cache;
  };

  /** The server has no storage, so it always renders the empty state. */
  getServerSnapshot = (): T[] => EMPTY;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    this.bindCrossTab();

    return () => {
      this.listeners.delete(listener);
    };
  };

  replace(items: T[]): WriteResult {
    return this.write(items);
  }

  add(item: T): WriteResult {
    return this.write([item, ...this.getSnapshot()]);
  }

  update(id: string, changes: Partial<T>): WriteResult {
    return this.write(
      this.getSnapshot().map((item) =>
        item.id === id ? { ...item, ...changes } : item
      )
    );
  }

  remove(id: string): WriteResult {
    return this.write(this.getSnapshot().filter((item) => item.id !== id));
  }

  clear(): WriteResult {
    return this.write([]);
  }

  private read(): T[] {
    if (!isBrowser()) return EMPTY;

    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return EMPTY;

      const parsed: unknown = JSON.parse(raw);
      if (!isEnvelope<T>(parsed)) return EMPTY;
      if (parsed.version !== SCHEMA_VERSION) return migrate<T>(parsed);

      // Drop anything that lost its id, which would break every keyed update.
      return parsed.items.filter(
        (item): item is T =>
          typeof item === 'object' && item !== null && typeof (item as T).id === 'string'
      );
    } catch {
      // Corrupt or unreadable JSON should not take the page down.
      return EMPTY;
    }
  }

  private write(items: T[]): WriteResult {
    if (!isBrowser()) return { ok: false, reason: 'unavailable' };

    const envelope: Envelope<T> = { version: SCHEMA_VERSION, items };

    try {
      window.localStorage.setItem(this.key, JSON.stringify(envelope));
    } catch (error) {
      if (isQuotaError(error)) return { ok: false, reason: 'quota' };
      return { ok: false, reason: 'unknown' };
    }

    this.cache = items;
    this.emit();
    return { ok: true };
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }

  private bindCrossTab(): void {
    if (this.crossTabBound || !isBrowser()) return;
    this.crossTabBound = true;

    // Keep other tabs of the same app in step.
    window.addEventListener('storage', (event) => {
      if (event.key !== this.key) return;
      this.cache = null;
      this.emit();
    });
  }
}

/** Shared empty array so repeated empty reads stay referentially equal. */
const EMPTY: never[] = [];

function isEnvelope<T>(value: unknown): value is Envelope<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Envelope<T>).version === 'number' &&
    Array.isArray((value as Envelope<T>).items)
  );
}

/**
 * Hook for future schema changes. Version 1 is the first release, so anything
 * carrying a different version is discarded rather than guessed at.
 */
function migrate<T>(envelope: Envelope<T>): T[] {
  void envelope;
  return EMPTY;
}

function isQuotaError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED'
  );
}
