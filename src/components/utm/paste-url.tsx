'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { parseUtmUrl } from '@/lib/utm/builder';
import type { UtmParams } from '@/lib/utm/builder';

interface PasteUrlProps {
  onParsed: (baseUrl: string, params: Partial<UtmParams>) => void;
}

/**
 * Loads an existing tagged URL back into the builder so it can be edited
 * rather than retyped.
 */
export function PasteUrl({ onParsed }: PasteUrlProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLoad = () => {
    const trimmed = value.trim();
    if (!trimmed) return;

    try {
      const { baseUrl, params } = parseUtmUrl(trimmed);
      onParsed(baseUrl, params);
      setValue('');
      setError(null);
    } catch {
      setError('That does not look like a valid URL.');
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="paste-url">Edit an existing link</Label>
      <div className="flex gap-2">
        <Input
          id="paste-url"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleLoad();
            }
          }}
          placeholder="Paste a tagged URL to load its values"
          error={!!error}
          aria-describedby={error ? 'paste-url-error' : undefined}
        />
        <Button type="button" variant="outline" onClick={handleLoad}>
          Load
        </Button>
      </div>
      {error && (
        <p id="paste-url-error" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
