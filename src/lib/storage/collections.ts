import { LocalCollection } from './local-store';
import type { SavedLink, SavedPreset } from './types';

export const savedLinks = new LocalCollection<SavedLink>('links');
export const savedPresets = new LocalCollection<SavedPreset>('presets');

type NewLink = Omit<SavedLink, 'id' | 'createdAt'>;
type NewPreset = Omit<SavedPreset, 'id' | 'createdAt' | 'updatedAt'>;

export function createLink(input: NewLink): SavedLink {
  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
}

export function createPreset(input: NewPreset): SavedPreset {
  const now = new Date().toISOString();

  return {
    ...input,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
}
