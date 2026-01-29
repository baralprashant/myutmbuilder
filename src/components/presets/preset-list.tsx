'use client';

import { useState } from 'react';
import { PresetCard } from './preset-card';
import { PresetForm } from './preset-form';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import type { Preset } from '@/db/schema';

interface PresetListProps {
  initialPresets: Preset[];
}

export function PresetList({ initialPresets }: PresetListProps) {
  const { addToast } = useToast();
  const [presets, setPresets] = useState<Preset[]>(initialPresets);
  const [showForm, setShowForm] = useState(false);
  const [editingPreset, setEditingPreset] = useState<Preset | null>(null);

  const handleCreate = async (data: {
    name: string;
    description?: string;
    defaultSource?: string;
    defaultMedium?: string;
    defaultCampaign?: string;
    defaultId?: string;
    defaultTerm?: string;
    defaultContent?: string;
    autoLowercase?: boolean;
  }) => {
    try {
      const response = await fetch('/api/presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        setPresets([result.data, ...presets]);
        setShowForm(false);
        addToast('Preset created successfully!', 'success');
      } else {
        addToast(result.error || 'Failed to create preset', 'error');
      }
    } catch {
      addToast('Failed to create preset', 'error');
    }
  };

  const handleUpdate = async (data: {
    name: string;
    description?: string;
    defaultSource?: string;
    defaultMedium?: string;
    defaultCampaign?: string;
    defaultId?: string;
    defaultTerm?: string;
    defaultContent?: string;
    autoLowercase?: boolean;
  }) => {
    if (!editingPreset) return;

    try {
      const response = await fetch(`/api/presets/${editingPreset.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        setPresets(
          presets.map((p) => (p.id === editingPreset.id ? result.data : p))
        );
        setEditingPreset(null);
        addToast('Preset updated successfully!', 'success');
      } else {
        addToast(result.error || 'Failed to update preset', 'error');
      }
    } catch {
      addToast('Failed to update preset', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this preset?')) return;

    try {
      const response = await fetch(`/api/presets/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        setPresets(presets.filter((p) => p.id !== id));
        addToast('Preset deleted successfully!', 'success');
      } else {
        addToast(result.error || 'Failed to delete preset', 'error');
      }
    } catch {
      addToast('Failed to delete preset', 'error');
    }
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
        <PresetForm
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
              onEdit={(p) => setEditingPreset(p)}
              onDelete={handleDelete}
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
    </div>
  );
}
