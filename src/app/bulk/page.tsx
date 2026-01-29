'use client';

import { useState } from 'react';
import { BulkModeToggle } from '@/components/bulk/bulk-mode-toggle';
import { BulkMatrixForm } from '@/components/bulk/bulk-matrix-form';
import { BulkRowsForm } from '@/components/bulk/bulk-rows-form';
import { BulkResults } from '@/components/bulk/bulk-results';
import { useToast } from '@/components/ui/toast';
import type { GeneratedUrl } from '@/lib/utm/builder';

export default function BulkPage() {
  const { addToast } = useToast();
  const [mode, setMode] = useState<'matrix' | 'rows'>('matrix');
  const [generatedUrls, setGeneratedUrls] = useState<GeneratedUrl[]>([]);

  const handleGenerate = (urls: GeneratedUrl[]) => {
    setGeneratedUrls(urls);
    addToast(`Generated ${urls.length} URL(s)!`, 'success');
  };

  const handleClear = () => {
    setGeneratedUrls([]);
  };

  const handleSaveAll = async () => {
    // Save all generated URLs to the database
    for (const url of generatedUrls) {
      await fetch('/api/utm-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseUrl: url.baseUrl,
          utmSource: url.params.source,
          utmMedium: url.params.medium,
          utmCampaign: url.params.campaign,
          utmId: url.params.id,
          utmTerm: url.params.term,
          utmContent: url.params.content,
        }),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Bulk Generation</h1>
        <p className="text-muted-foreground">
          Generate multiple UTM URLs at once
        </p>
      </div>

      <BulkModeToggle mode={mode} onChange={setMode} />

      {mode === 'matrix' ? (
        <BulkMatrixForm onGenerate={handleGenerate} />
      ) : (
        <BulkRowsForm onGenerate={handleGenerate} />
      )}

      {generatedUrls.length > 0 && (
        <BulkResults
          urls={generatedUrls}
          onClear={handleClear}
          onSaveAll={handleSaveAll}
        />
      )}
    </div>
  );
}
