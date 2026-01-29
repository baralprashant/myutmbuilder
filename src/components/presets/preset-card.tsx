'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Preset } from '@/db/schema';

interface PresetCardProps {
  preset: Preset;
  onEdit?: (preset: Preset) => void;
  onDelete?: (id: string) => void;
}

export function PresetCard({ preset, onEdit, onDelete }: PresetCardProps) {
  const fields = [
    { label: 'Source', value: preset.defaultSource },
    { label: 'Medium', value: preset.defaultMedium },
    { label: 'Campaign', value: preset.defaultCampaign },
    { label: 'ID', value: preset.defaultId },
    { label: 'Term', value: preset.defaultTerm },
    { label: 'Content', value: preset.defaultContent },
  ].filter((f) => f.value);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{preset.name}</CardTitle>
            {preset.description && (
              <p className="mt-1 text-sm text-muted-foreground">
                {preset.description}
              </p>
            )}
          </div>
          <Badge variant="secondary">
            Used {preset.usageCount} time{preset.usageCount !== 1 ? 's' : ''}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {fields.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {fields.map((field) => (
                <Badge key={field.label} variant="outline" className="font-mono">
                  {field.label}: {field.value}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No default values set
            </p>
          )}

          <div className="flex gap-2 pt-2">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(preset)}
              >
                <svg
                  className="mr-1 h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => onDelete(preset.id)}
              >
                <svg
                  className="mr-1 h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                Delete
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
