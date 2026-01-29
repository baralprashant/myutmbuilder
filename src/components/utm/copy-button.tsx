'use client';

import { Button, type ButtonProps } from '@/components/ui/button';
import { useClipboard } from '@/hooks/use-clipboard';
import { cn } from '@/lib/utils';

interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  text: string;
  onCopied?: () => void;
  children?: React.ReactNode;
}

export function CopyButton({
  text,
  onCopied,
  className,
  children,
  ...props
}: CopyButtonProps) {
  const { copied, copy } = useClipboard();

  const handleCopy = async () => {
    const success = await copy(text);
    if (success && onCopied) {
      onCopied();
    }
  };

  return (
    <Button
      onClick={handleCopy}
      className={cn(className)}
      variant={copied ? 'secondary' : 'default'}
      {...props}
    >
      {copied ? (
        <>
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          {children || 'Copy'}
        </>
      )}
    </Button>
  );
}
