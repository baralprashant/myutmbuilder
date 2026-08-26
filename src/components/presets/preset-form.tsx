'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { presetFormSchema } from '@/validations/preset';
import type { PresetInput } from './preset-list';
import type { SavedPreset } from '@/lib/storage/types';

interface PresetFormProps {
  preset?: SavedPreset;
  onSubmit: (data: PresetInput) => Promise<void>;
  onCancel?: () => void;
}

export function PresetForm({ preset, onSubmit, onCancel }: PresetFormProps) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState(preset?.name || '');
  const [description, setDescription] = useState(preset?.description || '');
  const [source, setSource] = useState(preset?.defaultSource || '');
  const [medium, setMedium] = useState(preset?.defaultMedium || '');
  const [campaign, setCampaign] = useState(preset?.defaultCampaign || '');
  const [utmId, setUtmId] = useState(preset?.defaultId || '');
  const [term, setTerm] = useState(preset?.defaultTerm || '');
  const [content, setContent] = useState(preset?.defaultContent || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      name,
      description: description || undefined,
      defaultSource: source || undefined,
      defaultMedium: medium || undefined,
      defaultCampaign: campaign || undefined,
      defaultId: utmId || undefined,
      defaultTerm: term || undefined,
      defaultContent: content || undefined,
    };

    const result = presetFormSchema.safeParse(data);
    if (!result.success) {
      const newErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as string;
        newErrors[path] = issue.message;
      });
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      await onSubmit(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{preset ? 'Edit Preset' : 'Create New Preset'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" required>
              Preset Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Newsletter Campaign"
              error={!!errors.name}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <p id="name-error" className="text-sm text-destructive">
                {errors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe when to use this preset"
              rows={2}
              error={!!errors.description}
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? 'description-error' : undefined}
            />
            {errors.description && (
              <p id="description-error" className="text-sm text-destructive">
                {errors.description}
              </p>
            )}
          </div>

          <div className="border-t pt-4">
            <p className="mb-3 text-sm font-medium text-muted-foreground">
              Default UTM Values (leave empty to skip)
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Input
                  id="source"
                  value={source}
                  error={!!errors.defaultSource}
                  aria-invalid={!!errors.defaultSource}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g., newsletter"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="medium">Medium</Label>
                <Input
                  id="medium"
                  value={medium}
                  error={!!errors.defaultMedium}
                  aria-invalid={!!errors.defaultMedium}
                  onChange={(e) => setMedium(e.target.value)}
                  placeholder="e.g., email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="campaign">Campaign</Label>
                <Input
                  id="campaign"
                  value={campaign}
                  error={!!errors.defaultCampaign}
                  aria-invalid={!!errors.defaultCampaign}
                  onChange={(e) => setCampaign(e.target.value)}
                  placeholder="e.g., weekly_update"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="utmId">ID</Label>
                <Input
                  id="utmId"
                  value={utmId}
                  error={!!errors.defaultId}
                  aria-invalid={!!errors.defaultId}
                  onChange={(e) => setUtmId(e.target.value)}
                  placeholder="e.g., abc123"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="term">Term</Label>
                <Input
                  id="term"
                  value={term}
                  error={!!errors.defaultTerm}
                  aria-invalid={!!errors.defaultTerm}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="e.g., keyword"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Input
                  id="content"
                  value={content}
                  error={!!errors.defaultContent}
                  aria-invalid={!!errors.defaultContent}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="e.g., banner_v1"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" loading={loading}>
              {preset ? 'Update Preset' : 'Create Preset'}
            </Button>
            {onCancel && (
              <Button type="button" variant="ghost" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
