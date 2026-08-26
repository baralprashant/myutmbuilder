'use client';

import { useMemo, useState } from 'react';
import { HistoryItem } from './history-item';
import { HistoryFilters } from './history-filters';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { useLocalCollection } from '@/hooks/use-local-collection';
import { savedLinks } from '@/lib/storage/collections';
import { downloadCsv, generateCsv } from '@/lib/csv/export';
import { capture } from '@/lib/analytics/events';
import type { SavedLink } from '@/lib/storage/types';

const PAGE_SIZE = 20;

function matchesSearch(link: SavedLink, term: string): boolean {
  const haystack = [
    link.utmCampaign,
    link.utmSource,
    link.utmMedium,
    link.label ?? '',
    link.baseUrl,
  ]
    .join('\n')
    .toLowerCase();

  return haystack.includes(term.toLowerCase());
}

export function HistoryList() {
  const { addToast } = useToast();
  const links = useLocalCollection(savedLinks);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim();
    return term ? links.filter((link) => matchesSearch(link, term)) : links;
  }, [links, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  // Deleting the last item on the final page would otherwise strand the user on
  // an empty page with the pagination controls unmounted.
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteId) return;

    const outcome = savedLinks.remove(pendingDeleteId);
    setPendingDeleteId(null);

    addToast(
      outcome.ok ? 'Link deleted.' : 'Could not delete link.',
      outcome.ok ? 'success' : 'error'
    );
  };

  const handleExport = () => {
    if (filtered.length === 0) return;

    // Export honours the active search, matching what is on screen.
    const filename = `utm-links-${new Date().toISOString().split('T')[0]}.csv`;
    downloadCsv(generateCsv(filtered), filename);

    capture({ name: 'csv_exported', source: 'history', count: filtered.length });
    addToast(`Exported ${filtered.length.toLocaleString()} link(s).`, 'success');
  };

  return (
    <div className="space-y-4">
      <HistoryFilters
        search={search}
        onSearchChange={handleSearchChange}
        onExport={handleExport}
        hasLinks={filtered.length > 0}
      />

      {visible.length > 0 ? (
        <>
          <div className="space-y-3">
            {visible.map((link) => (
              <HistoryItem
                key={link.id}
                link={link}
                onDelete={setPendingDeleteId}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                Showing {pageStart + 1} to{' '}
                {Math.min(pageStart + PAGE_SIZE, filtered.length)} of{' '}
                {filtered.length} links
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-muted-foreground">
            {search
              ? 'No links found matching your search.'
              : 'No saved links yet. Create your first UTM link.'}
          </p>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete this link?"
        description="It will be removed from this browser. This cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
