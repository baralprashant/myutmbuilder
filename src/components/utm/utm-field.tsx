'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { PlatformMacro } from '@/lib/platforms';

interface UtmFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  description?: string;
  className?: string;
  /** Platform macros offered as one-click inserts beneath the field. */
  macros?: PlatformMacro[];
  onInsertMacro?: (token: string) => void;
}

export function UtmField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  description,
  className,
  macros,
  onInsertMacro,
}: UtmFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>
      <Input
        id={id}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        error={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
      {macros && macros.length > 0 && onInsertMacro && (
        <div className="flex flex-wrap gap-1" role="group" aria-label={`Insert a macro into ${label}`}>
          {macros.map((macro) => (
            <button
              key={macro.token}
              type="button"
              title={macro.description}
              onClick={() => onInsertMacro(macro.token)}
              className="cursor-pointer rounded border border-border px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {macro.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
