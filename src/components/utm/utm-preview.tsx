'use client';

import { Badge } from '@/components/ui/badge';
import { validateUrl } from '@/lib/utm/validator';
import { cn } from '@/lib/utils';

interface UtmPreviewProps {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  id?: string;
  term?: string;
  content?: string;
  className?: string;
}

export function UtmPreview({
  baseUrl,
  source,
  medium,
  campaign,
  id,
  term,
  content,
  className,
}: UtmPreviewProps) {
  const hasAnyParam = source || medium || campaign || id || term || content;

  if (!baseUrl && !hasAnyParam) {
    return (
      <div className={cn('rounded-md border border-dashed border-border p-4', className)}>
        <p className="text-sm text-muted-foreground">
          Enter a URL and UTM parameters to see the preview
        </p>
      </div>
    );
  }

  // Show the URL the builder will actually produce. Previously this always
  // appended "?", so a base URL that already had a query string rendered
  // "?a=1?utm_source=" while the generated link correctly used "&".
  const normalizedBase = validateUrl(baseUrl).normalized ?? baseUrl.trim();
  const separator = normalizedBase.includes('?') ? '&' : '?';

  const params: { name: string; value: string; color: string }[] = [];

  if (source) params.push({ name: 'utm_source', value: source.toLowerCase(), color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' });
  if (medium) params.push({ name: 'utm_medium', value: medium.toLowerCase(), color: 'bg-green-500/10 text-green-600 dark:text-green-400' });
  if (campaign) params.push({ name: 'utm_campaign', value: campaign.toLowerCase(), color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' });
  if (id) params.push({ name: 'utm_id', value: id.toLowerCase(), color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400' });
  if (term) params.push({ name: 'utm_term', value: term.toLowerCase(), color: 'bg-pink-500/10 text-pink-600 dark:text-pink-400' });
  if (content) params.push({ name: 'utm_content', value: content.toLowerCase(), color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400' });

  return (
    <div className={cn('space-y-3', className)}>
      <p className="text-sm font-medium text-muted-foreground">Preview</p>
      <div className="rounded-md border border-border bg-muted/50 p-4">
        <div className="break-all font-mono text-sm">
          <span className="text-foreground">
            {normalizedBase || 'https://...'}
          </span>
          {params.length > 0 && (
            <>
              <span className="text-muted-foreground">{separator}</span>
              {params.map((param, index) => (
                <span key={param.name}>
                  {index > 0 && <span className="text-muted-foreground">&</span>}
                  <span className={cn('rounded px-1', param.color)}>
                    {param.name}={param.value}
                  </span>
                </span>
              ))}
            </>
          )}
        </div>
      </div>
      {params.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {params.map((param) => (
            <Badge key={param.name} variant="outline" className="font-mono text-xs">
              {param.name}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
