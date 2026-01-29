'use client';

import { useState, useEffect, useCallback } from 'react';
import { HistoryItem } from './history-item';
import { HistoryFilters } from './history-filters';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import type { UtmLink } from '@/db/schema';

interface HistoryListProps {
  initialLinks: UtmLink[];
  initialTotal: number;
}

export function HistoryList({ initialLinks, initialTotal }: HistoryListProps) {
  const { addToast } = useToast();
  const [links, setLinks] = useState<UtmLink[]>(initialLinks);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const limit = 20;
  const totalPages = Math.ceil(total / limit);

  const fetchLinks = useCallback(async (pageNum: number, searchTerm: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: limit.toString(),
      });
      if (searchTerm) {
        params.set('search', searchTerm);
      }

      const response = await fetch(`/api/utm-links?${params}`);
      const result = await response.json();

      if (result.success) {
        setLinks(result.data);
        setTotal(result.meta.total);
      }
    } catch {
      addToast('Failed to load links', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setPage(1);
      fetchLinks(1, search);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [search, fetchLinks]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchLinks(newPage, search);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this link?')) return;

    try {
      const response = await fetch(`/api/utm-links/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (result.success) {
        setLinks(links.filter((l) => l.id !== id));
        setTotal(total - 1);
        addToast('Link deleted successfully!', 'success');
      } else {
        addToast(result.error || 'Failed to delete link', 'error');
      }
    } catch {
      addToast('Failed to delete link', 'error');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await fetch('/api/export/csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `utm-links-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        addToast('CSV exported successfully!', 'success');
      } else {
        addToast('Failed to export CSV', 'error');
      }
    } catch {
      addToast('Failed to export CSV', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <HistoryFilters
        search={search}
        onSearchChange={setSearch}
        onExport={handleExport}
        exporting={exporting}
        hasLinks={total > 0}
      />

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>
      ) : links.length > 0 ? (
        <>
          <div className="space-y-3">
            {links.map((link) => (
              <HistoryItem key={link.id} link={link} onDelete={handleDelete} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * limit + 1} to{' '}
                {Math.min(page * limit, total)} of {total} links
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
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
              : 'No saved links yet. Create your first UTM link!'}
          </p>
        </div>
      )}
    </div>
  );
}
