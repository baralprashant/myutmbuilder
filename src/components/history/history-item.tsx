'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CopyButton } from '@/components/utm/copy-button';
import type { SavedLink } from '@/lib/storage/types';

interface HistoryItemProps {
  link: SavedLink;
  onDelete?: (id: string) => void;
}

export function HistoryItem({ link, onDelete }: HistoryItemProps) {
  const formattedDate = new Date(link.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="space-y-3">
        {/* Header with label and date */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {link.label && (
              <p className="font-medium truncate">{link.label}</p>
            )}
            <p className="text-xs text-muted-foreground">{formattedDate}</p>
          </div>
          <div className="flex items-center gap-1">
            <CopyButton text={link.fullUrl} size="sm" variant="ghost">
              Copy
            </CopyButton>
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Delete link ${link.label || link.fullUrl}`}
                className="text-destructive hover:text-destructive"
                onClick={() => onDelete(link.id)}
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
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </Button>
            )}
          </div>
        </div>

        {/* Full URL */}
        <div className="rounded-md bg-muted p-2">
          <p className="break-all font-mono text-xs">{link.fullUrl}</p>
        </div>

        {/* UTM Parameters */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className="font-mono text-xs">
            source: {link.utmSource}
          </Badge>
          <Badge variant="outline" className="font-mono text-xs">
            medium: {link.utmMedium}
          </Badge>
          <Badge variant="outline" className="font-mono text-xs">
            campaign: {link.utmCampaign}
          </Badge>
          {link.utmId && (
            <Badge variant="outline" className="font-mono text-xs">
              id: {link.utmId}
            </Badge>
          )}
          {link.utmTerm && (
            <Badge variant="outline" className="font-mono text-xs">
              term: {link.utmTerm}
            </Badge>
          )}
          {link.utmContent && (
            <Badge variant="outline" className="font-mono text-xs">
              content: {link.utmContent}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
