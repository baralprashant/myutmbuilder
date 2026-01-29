'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CopyButton } from '@/components/utm/copy-button';
import { useToast } from '@/components/ui/toast';
import { copyMultipleUrls } from '@/lib/clipboard';
import { generateBulkCsv, downloadCsv } from '@/lib/csv/export';
import type { GeneratedUrl } from '@/lib/utm/builder';

interface BulkResultsProps {
  urls: GeneratedUrl[];
  onClear: () => void;
  onSaveAll?: () => Promise<void>;
}

export function BulkResults({ urls, onClear, onSaveAll }: BulkResultsProps) {
  const { addToast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleCopyAll = async () => {
    const allUrls = urls.map((u) => u.fullUrl);
    const success = await copyMultipleUrls(allUrls);
    if (success) {
      addToast('All URLs copied to clipboard!', 'success');
    } else {
      addToast('Failed to copy URLs', 'error');
    }
  };

  const handleExportCsv = () => {
    const csvContent = generateBulkCsv(urls);
    downloadCsv(csvContent, `bulk-utm-${Date.now()}.csv`);
    addToast('CSV exported successfully!', 'success');
  };

  const handleSaveAll = async () => {
    if (!onSaveAll) return;
    setSaving(true);
    try {
      await onSaveAll();
      addToast('All links saved successfully!', 'success');
    } catch {
      addToast('Failed to save links', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Generated URLs</CardTitle>
            <p className="text-sm text-muted-foreground">
              {urls.length} URL(s) generated
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyAll}>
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
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              Copy All
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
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
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export CSV
            </Button>
            {onSaveAll && (
              <Button size="sm" onClick={handleSaveAll} loading={saving}>
                Save All
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="max-h-[400px] space-y-2 overflow-y-auto">
          {urls.map((url, index) => (
            <div
              key={index}
              className="flex items-start gap-3 rounded-md border border-border p-3"
            >
              <div className="flex-1 min-w-0 space-y-2">
                <p className="break-all font-mono text-sm">{url.fullUrl}</p>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-xs">
                    {url.params.source}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {url.params.medium}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {url.params.campaign}
                  </Badge>
                </div>
              </div>
              <CopyButton text={url.fullUrl} size="sm" variant="ghost">
                Copy
              </CopyButton>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="ghost" onClick={onClear}>
            Clear Results
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
