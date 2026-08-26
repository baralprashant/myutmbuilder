'use client';

import { useState } from 'react';
import { PresetCard } from './preset-card';
import { PresetForm } from './preset-form';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { useLocalCollection } from '@/hooks/use-local-collection';
import { createPreset, savedPresets } from '@/lib/storage/collections';
import type { SavedPreset } from '@/lib/storage/types';

export type PresetInput = Omit<
  SavedPreset,
  'id' | 'createdAt' | 'updatedAt'
>;

export function PresetList() {
  const { addToast } = useToast();
  const presets = useLocalCollection(savedPresets);

  const [showForm, setShowForm] = useState(false);
  const [editingPreset, setEditingPreset] = useState<SavedPreset | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const report = (ok: boolean, success: string, failure: string) => {
    addToast(ok ? success : failure, ok ? 'success' : 'error');
  };

  const handleCreate = async (data: PresetInput) => {
    const outcome = savedPresets.add(createPreset(data));
    if (outcome.ok) setShowForm(false);

    report(outcome.ok, 'Preset created.', 'Could not save preset.');
  };

  const handleUpdate = async (data: PresetInput) => {
    if (!editingPreset) return;

    const outcome = savedPresets.update(editingPreset.id, {
      ...data,
      updatedAt: new Date().toISOString(),
    });
    if (outcome.ok) setEditingPreset(null);

    report(outcome.ok, 'Preset updated.', 'Could not update preset.');
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteId) return;

    const outcome = savedPresets.remove(pendingDeleteId);
    setPendingDeleteId(null);

    report(outcome.ok, 'Preset deleted.', 'Could not delete preset.');
  };

  return (
    <div className="space-y-6">
      {!showForm && !editingPreset && (
        <Button onClick={() => setShowForm(true)}>
          <svg
            className="mr-2 h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Preset
        </Button>
      )}

      {showForm && (
        <PresetForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
      )}

      {editingPreset && (
        // The key forces a remount when switching between presets. Without it
        // React reuses the instance and the form keeps the previous preset's
        // values, because the fields initialise from props only once.
        <PresetForm
          key={editingPreset.id}
          preset={editingPreset}
          onSubmit={handleUpdate}
          onCancel={() => setEditingPreset(null)}
        />
      )}

      {presets.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {presets.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              onEdit={setEditingPreset}
              onDelete={setPendingDeleteId}
            />
          ))}
        </div>
      ) : (
        !showForm && (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <p className="text-muted-foreground">
              No presets yet. Create one to save your common UTM configurations.
            </p>
          </div>
        )
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete this preset?"
        description="It will be removed from this browser. This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
