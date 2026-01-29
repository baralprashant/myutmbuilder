'use client';

import { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UrlInput } from './url-input';
import { UtmField } from './utm-field';
import { UtmPreview } from './utm-preview';
import { CopyButton } from './copy-button';
import { buildUtmUrl } from '@/lib/utm/builder';
import { validateUrl } from '@/lib/utm/validator';
import { utmFormSchema } from '@/validations/utm';
import { useToast } from '@/components/ui/toast';
import type { Preset } from '@/db/schema';

interface UtmFormProps {
  presets?: Preset[];
  onSave?: (data: {
    baseUrl: string;
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    utmId?: string;
    utmTerm?: string;
    utmContent?: string;
    fullUrl: string;
    label?: string;
  }) => Promise<void>;
}

export function UtmForm({ presets = [], onSave }: UtmFormProps) {
  const { addToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Form state
  const [baseUrl, setBaseUrl] = useState('');
  const [source, setSource] = useState('');
  const [medium, setMedium] = useState('');
  const [campaign, setCampaign] = useState('');
  const [utmId, setUtmId] = useState('');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');
  const [label, setLabel] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validate and build URL
  const generatedUrl = useMemo(() => {
    const urlResult = validateUrl(baseUrl);
    if (!urlResult.valid || !source || !medium || !campaign) {
      return null;
    }

    try {
      return buildUtmUrl(urlResult.normalized!, {
        source,
        medium,
        campaign,
        id: utmId || undefined,
        term: term || undefined,
        content: content || undefined,
      });
    } catch {
      return null;
    }
  }, [baseUrl, source, medium, campaign, utmId, term, content]);

  // Check if form is valid
  const isValid = useMemo(() => {
    return !!generatedUrl;
  }, [generatedUrl]);

  // Load preset
  const loadPreset = useCallback((preset: Preset) => {
    if (preset.defaultSource) setSource(preset.defaultSource);
    if (preset.defaultMedium) setMedium(preset.defaultMedium);
    if (preset.defaultCampaign) setCampaign(preset.defaultCampaign);
    if (preset.defaultId) setUtmId(preset.defaultId);
    if (preset.defaultTerm) setTerm(preset.defaultTerm);
    if (preset.defaultContent) setContent(preset.defaultContent);
    addToast(`Loaded preset: ${preset.name}`, 'success');
  }, [addToast]);

  // Handle save
  const handleSave = async () => {
    if (!generatedUrl || !onSave) return;

    // Validate with Zod
    const result = utmFormSchema.safeParse({
      baseUrl,
      utmSource: source,
      utmMedium: medium,
      utmCampaign: campaign,
      utmId: utmId || undefined,
      utmTerm: term || undefined,
      utmContent: content || undefined,
      label: label || undefined,
    });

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
    setSaving(true);

    try {
      await onSave({
        baseUrl: result.data.baseUrl,
        utmSource: result.data.utmSource,
        utmMedium: result.data.utmMedium,
        utmCampaign: result.data.utmCampaign,
        utmId: result.data.utmId,
        utmTerm: result.data.utmTerm,
        utmContent: result.data.utmContent,
        fullUrl: generatedUrl,
        label: result.data.label,
      });
      addToast('Link saved successfully!', 'success');
    } catch {
      addToast('Failed to save link', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setBaseUrl('');
    setSource('');
    setMedium('');
    setCampaign('');
    setUtmId('');
    setTerm('');
    setContent('');
    setLabel('');
    setErrors({});
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Build Your UTM Link</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Preset selector */}
          {presets.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Quick Load Preset</p>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <Button
                    key={preset.id}
                    variant="outline"
                    size="sm"
                    onClick={() => loadPreset(preset)}
                  >
                    {preset.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* URL Input */}
          <UrlInput
            value={baseUrl}
            onChange={setBaseUrl}
            error={errors.baseUrl}
          />

          {/* Required UTM Fields */}
          <div className="grid gap-4 sm:grid-cols-3">
            <UtmField
              id="utmSource"
              label="Source"
              value={source}
              onChange={setSource}
              placeholder="google, facebook, newsletter"
              required
              error={errors.utmSource}
              description="utm_source"
            />
            <UtmField
              id="utmMedium"
              label="Medium"
              value={medium}
              onChange={setMedium}
              placeholder="cpc, email, social"
              required
              error={errors.utmMedium}
              description="utm_medium"
            />
            <UtmField
              id="utmCampaign"
              label="Campaign"
              value={campaign}
              onChange={setCampaign}
              placeholder="summer_sale, launch_2025"
              required
              error={errors.utmCampaign}
              description="utm_campaign"
            />
          </div>

          {/* Toggle Advanced Fields */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="gap-2"
          >
            <svg
              className={`h-4 w-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
            {showAdvanced ? 'Hide' : 'Show'} Advanced Options
          </Button>

          {/* Optional UTM Fields */}
          {showAdvanced && (
            <div className="grid gap-4 sm:grid-cols-3">
              <UtmField
                id="utmId"
                label="Campaign ID"
                value={utmId}
                onChange={setUtmId}
                placeholder="abc123"
                error={errors.utmId}
                description="utm_id"
              />
              <UtmField
                id="utmTerm"
                label="Term"
                value={term}
                onChange={setTerm}
                placeholder="running+shoes"
                error={errors.utmTerm}
                description="utm_term"
              />
              <UtmField
                id="utmContent"
                label="Content"
                value={content}
                onChange={setContent}
                placeholder="banner_v1, cta_blue"
                error={errors.utmContent}
                description="utm_content"
              />
            </div>
          )}

          {/* Label for saving */}
          {onSave && (
            <UtmField
              id="label"
              label="Label (optional)"
              value={label}
              onChange={setLabel}
              placeholder="Give this link a name for easy reference"
              error={errors.label}
            />
          )}
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardContent className="pt-6">
          <UtmPreview
            baseUrl={baseUrl}
            source={source}
            medium={medium}
            campaign={campaign}
            id={utmId}
            term={term}
            content={content}
          />
        </CardContent>
      </Card>

      {/* Generated URL & Actions */}
      {generatedUrl && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-sm font-medium">Generated URL</p>
                <div className="rounded-md border border-border bg-muted p-3">
                  <p className="break-all font-mono text-sm">{generatedUrl}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyButton text={generatedUrl} />
                {onSave && (
                  <Button
                    onClick={handleSave}
                    loading={saving}
                    disabled={!isValid}
                    variant="secondary"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                      />
                    </svg>
                    Save Link
                  </Button>
                )}
                <Button variant="ghost" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
