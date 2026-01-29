'use client';

import { cn } from '@/lib/utils';

interface BulkModeToggleProps {
  mode: 'matrix' | 'rows';
  onChange: (mode: 'matrix' | 'rows') => void;
}

export function BulkModeToggle({ mode, onChange }: BulkModeToggleProps) {
  return (
    <div className="inline-flex rounded-lg border border-border p-1">
      <button
        type="button"
        onClick={() => onChange('matrix')}
        className={cn(
          'rounded-md px-4 py-2 text-sm font-medium transition-colors',
          mode === 'matrix'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        Matrix Mode
      </button>
      <button
        type="button"
        onClick={() => onChange('rows')}
        className={cn(
          'rounded-md px-4 py-2 text-sm font-medium transition-colors',
          mode === 'rows'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        )}
      >
        Row-by-Row
      </button>
    </div>
  );
}
