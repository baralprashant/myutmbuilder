'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateBulkUrlsMatrix, type GeneratedUrl } from '@/lib/utm/builder';
import { validateUrl } from '@/lib/utm/validator';

interface BulkMatrixFormProps {
  onGenerate: (urls: GeneratedUrl[]) => void;
}

export function BulkMatrixForm({ onGenerate }: BulkMatrixFormProps) {
  const [baseUrls, setBaseUrls] = useState('');
  const [sources, setSources] = useState('');
  const [mediums, setMediums] = useState('');
  const [campaigns, setCampaigns] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const parseLines = (text: string): string[] => {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  };

  const handleGenerate = () => {
    const newErrors: Record<string, string> = {};

    const urlList = parseLines(baseUrls);
    const sourceList = parseLines(sources);
    const mediumList = parseLines(mediums);
    const campaignList = parseLines(campaigns);

    // Validate base URLs
    if (urlList.length === 0) {
      newErrors.baseUrls = 'At least one URL is required';
    } else {
      const invalidUrls = urlList.filter((url) => !validateUrl(url).valid);
      if (invalidUrls.length > 0) {
        newErrors.baseUrls = `Invalid URLs: ${invalidUrls.slice(0, 3).join(', ')}${invalidUrls.length > 3 ? '...' : ''}`;
      }
    }

    if (sourceList.length === 0) {
      newErrors.sources = 'At least one source is required';
    }
    if (mediumList.length === 0) {
      newErrors.mediums = 'At least one medium is required';
    }
    if (campaignList.length === 0) {
      newErrors.campaigns = 'At least one campaign is required';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    // Normalize URLs
    const normalizedUrls = urlList.map(
      (url) => validateUrl(url).normalized || url
    );

    const generated = generateBulkUrlsMatrix({
      baseUrls: normalizedUrls,
      sources: sourceList,
      mediums: mediumList,
      campaigns: campaignList,
    });

    onGenerate(generated);
  };

  const totalCombinations =
    parseLines(baseUrls).length *
    parseLines(sources).length *
    parseLines(mediums).length *
    parseLines(campaigns).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Matrix Mode</CardTitle>
        <p className="text-sm text-muted-foreground">
          Enter values one per line. All combinations will be generated.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label required>Base URLs</Label>
            <Textarea
              value={baseUrls}
              onChange={(e) => setBaseUrls(e.target.value)}
              placeholder="https://example.com/page1&#10;https://example.com/page2"
              rows={4}
              error={!!errors.baseUrls}
            />
            {errors.baseUrls && (
              <p className="text-sm text-destructive">{errors.baseUrls}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {parseLines(baseUrls).length} URL(s)
            </p>
          </div>

          <div className="space-y-2">
            <Label required>Sources (utm_source)</Label>
            <Textarea
              value={sources}
              onChange={(e) => setSources(e.target.value)}
              placeholder="google&#10;facebook&#10;twitter"
              rows={4}
              error={!!errors.sources}
            />
            {errors.sources && (
              <p className="text-sm text-destructive">{errors.sources}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {parseLines(sources).length} source(s)
            </p>
          </div>

          <div className="space-y-2">
            <Label required>Mediums (utm_medium)</Label>
            <Textarea
              value={mediums}
              onChange={(e) => setMediums(e.target.value)}
              placeholder="cpc&#10;email&#10;social"
              rows={4}
              error={!!errors.mediums}
            />
            {errors.mediums && (
              <p className="text-sm text-destructive">{errors.mediums}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {parseLines(mediums).length} medium(s)
            </p>
          </div>

          <div className="space-y-2">
            <Label required>Campaigns (utm_campaign)</Label>
            <Textarea
              value={campaigns}
              onChange={(e) => setCampaigns(e.target.value)}
              placeholder="summer_sale&#10;winter_promo"
              rows={4}
              error={!!errors.campaigns}
            />
            {errors.campaigns && (
              <p className="text-sm text-destructive">{errors.campaigns}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {parseLines(campaigns).length} campaign(s)
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4">
          <p className="text-sm text-muted-foreground">
            Will generate{' '}
            <span className="font-semibold text-foreground">
              {totalCombinations || 0}
            </span>{' '}
            URL(s)
          </p>
          <Button onClick={handleGenerate} disabled={totalCombinations === 0}>
            Generate URLs
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
