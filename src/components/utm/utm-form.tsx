'use client';

import { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UrlInput } from './url-input';
import { UtmField } from './utm-field';
import { UtmPreview } from './utm-preview';
import { CopyButton } from './copy-button';
import { buildUtmUrl, type UtmParams } from '@/lib/utm/builder';
import { validateUrl } from '@/lib/utm/validator';
import { utmFormSchema } from '@/validations/utm';
import { useToast } from '@/components/ui/toast';
import { useLocalCollection } from '@/hooks/use-local-collection';
import {
  createLink,
  savedLinks,
  savedPresets,
} from '@/lib/storage/collections';
import type { SavedPreset } from '@/lib/storage/types';
import { PlatformPicker } from './platform-picker';
import { PasteUrl } from './paste-url';
import { Ga4ChannelNotice } from './ga4-channel-notice';
import type { Platform, PlatformId } from '@/lib/platforms';
import { capture } from '@/lib/analytics/events';
import { containsMacro } from '@/lib/utm/macros';

interface UtmFormProps {
  /** Preselects a platform, used by the per-platform landing pages. */
  initialPlatform?: Platform;
}

export function UtmForm({ initialPlatform }: UtmFormProps = {}) {
  const { addToast } = useToast();
  const presets = useLocalCollection(savedPresets);

  const seed = initialPlatform?.defaults;
  const [saving, setSaving] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(seed?.id || seed?.term || seed?.content)
  );

  // Form state
  const [baseUrl, setBaseUrl] = useState('');
  const [source, setSource] = useState(seed?.source ?? '');
  const [medium, setMedium] = useState(seed?.medium ?? '');
  const [campaign, setCampaign] = useState(seed?.campaign ?? '');
  const [utmId, setUtmId] = useState(seed?.id ?? '');
  const [term, setTerm] = useState(seed?.term ?? '');
  const [content, setContent] = useState(seed?.content ?? '');
  const [label, setLabel] = useState('');
  const [platformId, setPlatformId] = useState<PlatformId | null>(
    initialPlatform?.id ?? null
  );
  const [platform, setPlatform] = useState<Platform | null>(
    initialPlatform ?? null
  );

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

  const insertMacro = useCallback(
    (setter: (value: string) => void, token: string) => {
      setter(token);
      capture({
        name: 'macro_inserted',
        platform: platformId ?? 'none',
        token,
      });
    },
    [platformId]
  );

  // LinkedIn maps dynamic values in Campaign Manager rather than in the URL,
  // so no macro buttons are offered for it.
  const inlineMacros =
    platform && platform.inlineMacros ? platform.macros : undefined;

  // Check if form is valid
  const isValid = useMemo(() => {
    return !!generatedUrl;
  }, [generatedUrl]);

  // Applying a platform fills in the values it recommends, including the
  // macros that platform substitutes at click time.
  const applyPlatform = useCallback(
    (next: Platform | null) => {
      setPlatform(next);
      setPlatformId(next?.id ?? null);
      if (!next) return;

      // Every field is overwritten, including with an empty string, so that
      // switching platforms cannot leave a macro belonging to the previous one
      // behind. Meta's {{campaign.id}} in utm_id would otherwise survive a
      // switch to TikTok and never resolve.
      const { defaults } = next;
      setSource(defaults.source);
      setMedium(defaults.medium);
      setCampaign(defaults.campaign ?? '');
      setUtmId(defaults.id ?? '');
      setTerm(defaults.term ?? '');
      setContent(defaults.content ?? '');
      if (defaults.id || defaults.term || defaults.content) setShowAdvanced(true);

      capture({ name: 'platform_selected', platform: next.id });
      addToast(`Applied ${next.name} defaults.`, 'success');
    },
    [addToast]
  );

  const handleParsedUrl = useCallback(
    (parsedBaseUrl: string, parsed: Partial<UtmParams>) => {
      // The pasted URL becomes the whole state, so a parameter it does not
      // carry is cleared rather than left over from whatever was there before.
      setBaseUrl(parsedBaseUrl);
      setSource(parsed.source ?? '');
      setMedium(parsed.medium ?? '');
      setCampaign(parsed.campaign ?? '');
      setUtmId(parsed.id ?? '');
      setTerm(parsed.term ?? '');
      setContent(parsed.content ?? '');
      if (parsed.id || parsed.term || parsed.content) setShowAdvanced(true);

      capture({ name: 'url_pasted' });
      addToast('Loaded values from the pasted URL.', 'success');
    },
    [addToast]
  );

  // Load preset
  const loadPreset = useCallback((preset: SavedPreset) => {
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
    if (!generatedUrl) return;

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

    const outcome = savedLinks.add(
      createLink({
        baseUrl: result.data.baseUrl,
        utmSource: result.data.utmSource,
        utmMedium: result.data.utmMedium,
        utmCampaign: result.data.utmCampaign,
        utmId: result.data.utmId,
        utmTerm: result.data.utmTerm,
        utmContent: result.data.utmContent,
        fullUrl: generatedUrl,
        label: result.data.label,
      })
    );

    setSaving(false);

    if (outcome.ok) {
      capture({
        name: 'link_saved',
        hasMacro: containsMacro(generatedUrl),
        platform: platformId ?? undefined,
      });
      addToast('Link saved to this browser.', 'success');
      return;
    }

    addToast(
      outcome.reason === 'quota'
        ? 'Browser storage is full. Delete some saved links and try again.'
        : 'Could not save. Browser storage is unavailable.',
      'error'
    );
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
          <PlatformPicker selected={platformId} onSelect={applyPlatform} />

          <PasteUrl onParsed={handleParsedUrl} />

          {/* Preset selector */}
          {presets.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-medium" id="quick-load-presets">
                Quick Load Preset
              </h2>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-labelledby="quick-load-presets"
              >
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
              macros={inlineMacros}
              onInsertMacro={(token) => insertMacro(setCampaign, token)}
            />
          </div>

          <Ga4ChannelNotice
            source={source}
            medium={medium}
            onApplySuggestion={setMedium}
          />

          {/* Toggle Advanced Fields */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={showAdvanced}
            aria-controls="utm-advanced-options"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="gap-2"
          >
            <svg
              aria-hidden="true"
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
            <div id="utm-advanced-options" className="grid gap-4 sm:grid-cols-3">
              <UtmField
                id="utmId"
                label="Campaign ID"
                value={utmId}
                onChange={setUtmId}
                placeholder="abc123"
                error={errors.utmId}
                description="utm_id"
                macros={inlineMacros}
                onInsertMacro={(token) => insertMacro(setUtmId, token)}
              />
              <UtmField
                id="utmTerm"
                label="Term"
                value={term}
                onChange={setTerm}
                placeholder="running shoes"
                error={errors.utmTerm}
                description="utm_term"
                macros={inlineMacros}
                onInsertMacro={(token) => insertMacro(setTerm, token)}
              />
              <UtmField
                id="utmContent"
                label="Content"
                value={content}
                onChange={setContent}
                placeholder="banner_v1, cta_blue"
                error={errors.utmContent}
                description="utm_content"
                macros={inlineMacros}
                onInsertMacro={(token) => insertMacro(setContent, token)}
              />
            </div>
          )}

          {/* Label for saving */}
          {(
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
                {(
                  <Button
                    onClick={handleSave}
                    loading={saving}
                    disabled={!isValid}
                    variant="secondary"
                  >
                    <svg
                      aria-hidden="true"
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
