'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { classifyChannel } from '@/lib/ga4/channels';
import { containsMacro } from '@/lib/utm/macros';
import { capture } from '@/lib/analytics/events';

interface Ga4ChannelNoticeProps {
  source: string;
  medium: string;
  onApplySuggestion?: (medium: string) => void;
}

/**
 * Shows which GA4 default channel group the current source and medium will
 * land in, and warns before the traffic disappears into Unassigned.
 */
export function Ga4ChannelNotice({
  source,
  medium,
  onApplySuggestion,
}: Ga4ChannelNoticeProps) {
  if (!source || !medium) return null;

  // A macro resolves at delivery time, so its channel cannot be known here.
  if (containsMacro(source) || containsMacro(medium)) {
    return (
      <div className="rounded-md border border-border bg-muted/50 p-3">
        <p className="text-sm text-muted-foreground">
          Source or medium contains a macro, so the GA4 channel depends on the
          value the platform substitutes at click time.
        </p>
      </div>
    );
  }

  const result = classifyChannel(source, medium);

  if (!result.unassigned) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 p-3">
        <span className="text-sm text-muted-foreground">GA4 channel</span>
        <Badge variant="success">{result.channel}</Badge>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="space-y-2 rounded-md border border-destructive bg-destructive/10 p-3"
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-destructive">
          GA4 channel: {result.channel}
        </span>
      </div>
      <p className="text-sm text-destructive">{result.warning}</p>
      {result.suggestion && onApplySuggestion && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            const suggestion = result.suggestion as string;
            capture({
              name: 'ga4_suggestion_applied',
              from: medium,
              to: suggestion,
            });
            onApplySuggestion(suggestion);
          }}
        >
          Use &quot;{result.suggestion}&quot;
        </Button>
      )}
    </div>
  );
}
