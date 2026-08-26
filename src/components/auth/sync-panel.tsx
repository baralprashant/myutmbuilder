'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { useLocalCollection } from '@/hooks/use-local-collection';
import { savedLinks, savedPresets } from '@/lib/storage/collections';
import type { SavedLink, SavedPreset } from '@/lib/storage/types';

interface SyncResponse {
  data?: { links: SavedLink[]; presets: SavedPreset[] };
  merged?: { linksAdded: number; presetsWritten: number };
  error?: string;
}

export function SyncPanel({ isPro }: { isPro: boolean }) {
  const { addToast } = useToast();
  const links = useLocalCollection(savedLinks);
  const presets = useLocalCollection(savedPresets);

  const [pending, setPending] = useState(false);

  const applyRemote = (data: NonNullable<SyncResponse['data']>) => {
    // The server returns the union of both sides, so the browser adopts it
    // wholesale rather than trying to reconcile locally.
    savedLinks.replace(data.links);
    savedPresets.replace(data.presets);
  };

  const handleSync = async () => {
    setPending(true);

    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          links: savedLinks.getSnapshot(),
          presets: savedPresets.getSnapshot(),
        }),
      });

      const result: SyncResponse = await response.json();

      if (!response.ok || !result.data) {
        addToast(result.error ?? 'Sync failed.', 'error');
        return;
      }

      applyRemote(result.data);
      addToast(
        `Synced. ${result.data.links.length.toLocaleString()} link(s) and ${result.data.presets.length.toLocaleString()} preset(s) in your account.`,
        'success'
      );
    } catch {
      addToast('Sync failed. Check your connection and try again.', 'error');
    } finally {
      setPending(false);
    }
  };

  if (!isPro) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cloud sync</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Your {links.length.toLocaleString()} saved link(s) and{' '}
            {presets.length.toLocaleString()} preset(s) live in this browser
            only. Pro keeps them on every device you sign in from.
          </p>
          <Link
            href="/pricing"
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            See Pro
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cloud sync</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          This browser holds {links.length.toLocaleString()} link(s) and{' '}
          {presets.length.toLocaleString()} preset(s). Syncing merges them with
          your account, so nothing is lost from either side.
        </p>
        <Button onClick={handleSync} loading={pending}>
          Sync now
        </Button>
      </CardContent>
    </Card>
  );
}
