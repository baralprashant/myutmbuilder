'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  countBulkMatrixCombinations,
  generateBulkUrlsMatrix,
  MAX_BULK_URLS,
  type GeneratedUrl,
} from '@/lib/utm/builder';
import { bulkMatrixSchema } from '@/validations/utm';
import { cn } from '@/lib/utils';

interface BulkMatrixFormProps {
  onGenerate: (urls: GeneratedUrl[]) => void;
}

function parseLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function BulkMatrixForm({ onGenerate }: BulkMatrixFormProps) {
  const [baseUrls, setBaseUrls] = useState('');
  const [sources, setSources] = useState('');
  const [mediums, setMediums] = useState('');
  const [campaigns, setCampaigns] = useState('');
  const [ids, setIds] = useState('');
  const [terms, setTerms] = useState('');
  const [contents, setContents] = useState('');
  const [showOptional, setShowOptional] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const lists = {
    baseUrls: parseLines(baseUrls),
    sources: parseLines(sources),
    mediums: parseLines(mediums),
    campaigns: parseLines(campaigns),
    ids: parseLines(ids),
    terms: parseLines(terms),
    contents: parseLines(contents),
  };

  const totalCombinations = countBulkMatrixCombinations(lists);
  const overLimit = totalCombinations > MAX_BULK_URLS;

  const handleGenerate = () => {
    // The same schema the single-link builder uses, so a value accepted here
    // cannot be rejected later.
    const parsed = bulkMatrixSchema.safeParse(lists);

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};

      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0]);
        if (fieldErrors[field]) continue;

        const index = issue.path[1];
        fieldErrors[field] =
          typeof index === 'number'
            ? `Line ${index + 1}: ${issue.message}`
            : issue.message;
      }

      setErrors(fieldErrors);
      return;
    }

    if (overLimit) {
      setErrors({
        limit: `This would generate ${totalCombinations.toLocaleString()} URLs. The limit is ${MAX_BULK_URLS.toLocaleString()}. Remove some values and generate in smaller batches.`,
      });
      return;
    }

    setErrors({});
    onGenerate(generateBulkUrlsMatrix(parsed.data));
  };

  const fields = [
    {
      key: 'baseUrls',
      label: 'Base URLs',
      required: true,
      value: baseUrls,
      set: setBaseUrls,
      placeholder: 'https://example.com/page1\nhttps://example.com/page2',
      unit: 'URL',
    },
    {
      key: 'sources',
      label: 'Sources (utm_source)',
      required: true,
      value: sources,
      set: setSources,
      placeholder: 'google\nfacebook\ntwitter',
      unit: 'source',
    },
    {
      key: 'mediums',
      label: 'Mediums (utm_medium)',
      required: true,
      value: mediums,
      set: setMediums,
      placeholder: 'cpc\nemail\nsocial',
      unit: 'medium',
    },
    {
      key: 'campaigns',
      label: 'Campaigns (utm_campaign)',
      required: true,
      value: campaigns,
      set: setCampaigns,
      placeholder: 'summer_sale\nwinter_promo',
      unit: 'campaign',
    },
  ];

  const optionalFields = [
    {
      key: 'ids',
      label: 'IDs (utm_id)',
      value: ids,
      set: setIds,
      placeholder: 'abc123',
    },
    {
      key: 'terms',
      label: 'Terms (utm_term)',
      value: terms,
      set: setTerms,
      placeholder: 'running shoes',
    },
    {
      key: 'contents',
      label: 'Contents (utm_content)',
      value: contents,
      set: setContents,
      placeholder: 'banner_v1',
    },
  ];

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
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={field.key} required={field.required}>
                {field.label}
              </Label>
              <Textarea
                id={field.key}
                name={field.key}
                value={field.value}
                onChange={(event) => field.set(event.target.value)}
                placeholder={field.placeholder}
                rows={4}
                required={field.required}
                error={!!errors[field.key]}
                aria-invalid={!!errors[field.key]}
                aria-describedby={
                  errors[field.key] ? `${field.key}-error` : undefined
                }
              />
              {errors[field.key] && (
                <p id={`${field.key}-error`} className="text-sm text-destructive">
                  {errors[field.key]}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {lists[field.key as keyof typeof lists].length} {field.unit}(s)
              </p>
            </div>
          ))}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={showOptional}
          aria-controls="matrix-optional-params"
          onClick={() => setShowOptional(!showOptional)}
        >
          {showOptional ? 'Hide' : 'Show'} optional parameters
        </Button>

        {showOptional && (
          <div id="matrix-optional-params" className="grid gap-4 md:grid-cols-3">
            {optionalFields.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key}>{field.label}</Label>
                <Textarea
                  id={field.key}
                  name={field.key}
                  value={field.value}
                  onChange={(event) => field.set(event.target.value)}
                  placeholder={field.placeholder}
                  rows={3}
                  error={!!errors[field.key]}
                  aria-invalid={!!errors[field.key]}
                  aria-describedby={
                    errors[field.key] ? `${field.key}-error` : undefined
                  }
                />
                {errors[field.key] && (
                  <p
                    id={`${field.key}-error`}
                    className="text-sm text-destructive"
                  >
                    {errors[field.key]}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {lists[field.key as keyof typeof lists].length} value(s)
                </p>
              </div>
            ))}
          </div>
        )}

        {errors.limit && (
          <p
            role="alert"
            className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive"
          >
            {errors.limit}
          </p>
        )}

        <div className="flex items-center justify-between pt-4">
          <p className="text-sm text-muted-foreground">
            Will generate{' '}
            <span
              className={cn(
                'font-semibold',
                overLimit ? 'text-destructive' : 'text-foreground'
              )}
            >
              {totalCombinations.toLocaleString()}
            </span>{' '}
            URL(s)
            {overLimit && ` (limit is ${MAX_BULK_URLS.toLocaleString()})`}
          </p>
          <Button
            onClick={handleGenerate}
            disabled={totalCombinations === 0 || overLimit}
          >
            Generate URLs
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
