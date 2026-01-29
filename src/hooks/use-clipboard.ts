'use client';

import { useState, useCallback } from 'react';
import { copyToClipboard } from '@/lib/clipboard';

interface UseClipboardReturn {
  copied: boolean;
  copy: (text: string) => Promise<boolean>;
  error: Error | null;
}

export function useClipboard(options: { timeout?: number } = {}): UseClipboardReturn {
  const { timeout = 2000 } = options;
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        const success = await copyToClipboard(text);
        if (success) {
          setCopied(true);
          setError(null);
          setTimeout(() => setCopied(false), timeout);
          return true;
        } else {
          throw new Error('Copy failed');
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Copy failed'));
        setCopied(false);
        return false;
      }
    },
    [timeout]
  );

  return { copied, copy, error };
}
