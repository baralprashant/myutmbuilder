'use client';

import { Button } from '@/components/ui/button';
import { PLATFORMS, type Platform, type PlatformId } from '@/lib/platforms';
import { cn } from '@/lib/utils';

interface PlatformPickerProps {
  selected: PlatformId | null;
  onSelect: (platform: Platform | null) => void;
}

export function PlatformPicker({ selected, onSelect }: PlatformPickerProps) {
  const current = PLATFORMS.find((platform) => platform.id === selected);

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <h2 className="text-sm font-medium" id="platform-picker-label">
          Ad platform
        </h2>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-labelledby="platform-picker-label"
        >
          {PLATFORMS.map((platform) => (
            <Button
              key={platform.id}
              type="button"
              size="sm"
              variant={selected === platform.id ? 'default' : 'outline'}
              aria-pressed={selected === platform.id}
              onClick={() =>
                onSelect(selected === platform.id ? null : platform)
              }
            >
              {platform.name}
            </Button>
          ))}
        </div>
      </div>

      {current && (
        <div className="space-y-2">
          {current.notes.map((note) => (
            <p
              key={note.message}
              className={cn(
                'rounded-md border p-3 text-sm',
                note.severity === 'warning'
                  ? 'border-destructive bg-destructive/10 text-destructive'
                  : 'border-border bg-muted/50 text-muted-foreground'
              )}
            >
              {note.message}
            </p>
          ))}
          <p className="text-xs text-muted-foreground">
            <a
              href={current.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              {current.name} tracking documentation
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
