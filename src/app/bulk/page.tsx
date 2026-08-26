'use client';

import { useState } from 'react';
import { BulkModeToggle } from '@/components/bulk/bulk-mode-toggle';
import { BulkMatrixForm } from '@/components/bulk/bulk-matrix-form';
import { BulkRowsForm } from '@/components/bulk/bulk-rows-form';
import {
  BulkResults,
  type SaveAllResult,
} from '@/components/bulk/bulk-results';
import { useToast } from '@/components/ui/toast';
import { createLink, savedLinks } from '@/lib/storage/collections';
import { buildUtmUrl, type GeneratedUrl } from '@/lib/utm/builder';
import { capture } from '@/lib/analytics/events';

export default function BulkPage() {
  const { addToast } = useToast();
  const [mode, setMode] = useState<'matrix' | 'rows'>('matrix');
  const [generatedUrls, setGeneratedUrls] = useState<GeneratedUrl[]>([]);

  const handleGenerate = (urls: GeneratedUrl[]) => {
    setGeneratedUrls(urls);
    capture({ name: 'bulk_generated', mode, count: urls.length });
    addToast(`Generated ${urls.length.toLocaleString()} URL(s).`, 'success');
  };

  const handleClear = () => {
    setGeneratedUrls([]);
  };

  const handleSaveAll = async (): Promise<SaveAllResult> => {
    // One local write for the whole batch instead of a request per URL.
    const created = generatedUrls.map((url) =>
      createLink({
        baseUrl: url.baseUrl,
        utmSource: url.params.source,
        utmMedium: url.params.medium,
        utmCampaign: url.params.campaign,
        utmId: url.params.id,
        utmTerm: url.params.term,
        utmContent: url.params.content,
        fullUrl: url.fullUrl || buildUtmUrl(url.baseUrl, url.params),
      })
    );

    const outcome = savedLinks.replace([...created, ...savedLinks.getSnapshot()]);

    if (outcome.ok) {
      capture({ name: 'bulk_saved', count: created.length });
      return { saved: created.length, failed: 0 };
    }

    return { saved: 0, failed: created.length };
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
