import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalCollection } from './local-store';

interface Item {
  id: string;
  name: string;
}

/** Minimal in-memory localStorage so these tests can run in the node env. */
class MemoryStorage {
  private data = new Map<string, string>();
  failNextWrite: 'quota' | 'other' | null = null;

  getItem(key: string): string | null {
    return this.data.has(key) ? (this.data.get(key) as string) : null;
  }

  setItem(key: string, value: string): void {
    if (this.failNextWrite) {
      const error = new Error('write failed');
      error.name =
        this.failNextWrite === 'quota' ? 'QuotaExceededError' : 'SecurityError';
      this.failNextWrite = null;
      throw error;
    }
    this.data.set(key, value);
  }

  raw(key: string): string | null {
    return this.getItem(key);
  }

  seed(key: string, value: string): void {
    this.data.set(key, value);
  }
}

let storage: MemoryStorage;

beforeEach(() => {
  storage = new MemoryStorage();
  vi.stubGlobal('window', {
    localStorage: storage,
    addEventListener: () => {},
  });
});

function makeCollection(name = 'items') {
  return new LocalCollection<Item>(name);
}

describe('LocalCollection', () => {
  it('starts empty', () => {
    expect(makeCollection().getSnapshot()).toEqual([]);
  });

  it('adds items newest first and persists them', () => {
    const collection = makeCollection();
    collection.add({ id: '1', name: 'first' });
    collection.add({ id: '2', name: 'second' });

    expect(collection.getSnapshot().map((i) => i.id)).toEqual(['2', '1']);
    expect(storage.raw('utmmacro.items.v1')).toContain('"version":1');
  });

  it('returns a stable reference between writes', () => {
    const collection = makeCollection();
    collection.add({ id: '1', name: 'a' });

    // useSyncExternalStore loops forever if this is not referentially equal.
    expect(collection.getSnapshot()).toBe(collection.getSnapshot());
  });

  it('returns a new reference after a write', () => {
    const collection = makeCollection();
    const before = collection.getSnapshot();
    collection.add({ id: '1', name: 'a' });

    expect(collection.getSnapshot()).not.toBe(before);
  });

  it('updates an item by id without touching the others', () => {
    const collection = makeCollection();
    collection.add({ id: '1', name: 'a' });
    collection.add({ id: '2', name: 'b' });
    collection.update('1', { name: 'changed' });

    const byId = Object.fromEntries(
      collection.getSnapshot().map((i) => [i.id, i.name])
    );
    expect(byId).toEqual({ '1': 'changed', '2': 'b' });
  });

  it('removes an item by id', () => {
    const collection = makeCollection();
    collection.add({ id: '1', name: 'a' });
    collection.add({ id: '2', name: 'b' });
    collection.remove('1');

    expect(collection.getSnapshot().map((i) => i.id)).toEqual(['2']);
  });

  it('notifies subscribers on write', () => {
    const collection = makeCollection();
    const listener = vi.fn();
    collection.subscribe(listener);

    collection.add({ id: '1', name: 'a' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('stops notifying after unsubscribe', () => {
    const collection = makeCollection();
    const listener = vi.fn();
    const unsubscribe = collection.subscribe(listener);
    unsubscribe();

    collection.add({ id: '1', name: 'a' });
    expect(listener).not.toHaveBeenCalled();
  });

  it('reports a quota failure instead of throwing', () => {
    const collection = makeCollection();
    storage.failNextWrite = 'quota';

    expect(collection.add({ id: '1', name: 'a' })).toEqual({
      ok: false,
      reason: 'quota',
    });
  });

  it('reports unknown write failures instead of throwing', () => {
    const collection = makeCollection();
    storage.failNextWrite = 'other';

    expect(collection.add({ id: '1', name: 'a' })).toEqual({
      ok: false,
      reason: 'unknown',
    });
  });

  it('does not corrupt the snapshot when a write fails', () => {
    const collection = makeCollection();
    collection.add({ id: '1', name: 'a' });
    storage.failNextWrite = 'quota';
    collection.add({ id: '2', name: 'b' });

    expect(collection.getSnapshot().map((i) => i.id)).toEqual(['1']);
  });

  it('degrades to empty on corrupt JSON', () => {
    storage.seed('utmmacro.items.v1', '{not json');
    expect(makeCollection().getSnapshot()).toEqual([]);
  });

  it('degrades to empty when the envelope shape is wrong', () => {
    storage.seed('utmmacro.items.v1', '{"version":1,"items":"nope"}');
    expect(makeCollection().getSnapshot()).toEqual([]);
  });

  it('discards data written by a different schema version', () => {
    storage.seed(
      'utmmacro.items.v1',
      JSON.stringify({ version: 99, items: [{ id: '1', name: 'a' }] })
    );
    expect(makeCollection().getSnapshot()).toEqual([]);
  });

  it('drops entries missing an id', () => {
    storage.seed(
      'utmmacro.items.v1',
      JSON.stringify({ version: 1, items: [{ id: '1', name: 'a' }, { name: 'b' }] })
    );
    expect(makeCollection().getSnapshot()).toHaveLength(1);
  });

  it('keeps separate collections isolated', () => {
    const links = makeCollection('links');
    const presets = makeCollection('presets');
    links.add({ id: '1', name: 'a' });

    expect(presets.getSnapshot()).toEqual([]);
  });

  it('renders empty on the server', () => {
    expect(makeCollection().getServerSnapshot()).toEqual([]);
  });
});
