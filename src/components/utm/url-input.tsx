'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { validateUrl } from '@/lib/utm/validator';
import { useState, useMemo } from 'react';

interface UrlInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidChange?: (isValid: boolean, normalizedUrl?: string) => void;
  error?: string;
  className?: string;
}

export function UrlInput({
  value,
  onChange,
  onValidChange,
  error: externalError,
  className,
}: UrlInputProps) {
  const [touched, setTouched] = useState(false);

  // Compute validation result using useMemo instead of useEffect
  const validationResult = useMemo(() => {
    if (!touched || !value) {
      return { valid: true, error: undefined };
    }
    return validateUrl(value);
  }, [value, touched]);

  // Call onValidChange in the change handler instead of an effect
  const handleChange = (newValue: string) => {
    onChange(newValue);
    if (touched && onValidChange) {
      const result = validateUrl(newValue);
      if (result.valid) {
        onValidChange(true, result.normalized);
      } else {
        onValidChange(false);
      }
    }
  };

  const handleBlur = () => {
    setTouched(true);
    if (value && onValidChange) {
      const result = validateUrl(value);
      if (result.valid) {
        onValidChange(true, result.normalized);
      } else {
        onValidChange(false);
      }
    }
  };

  const error = externalError || (touched && !validationResult.valid ? validationResult.error : undefined);

  return (
    <div className={className}>
      <div className="space-y-2">
        <Label htmlFor="baseUrl" required>
          Website URL
        </Label>
        <Input
          id="baseUrl"
          name="baseUrl"
          type="url"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          placeholder="https://example.com/page"
          error={!!error}
          aria-describedby={error ? 'baseUrl-error' : undefined}
        />
        {error && (
          <p id="baseUrl-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
