'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Catches errors thrown by the root layout itself. It replaces the whole
 * document, so it has to render its own html and body and cannot rely on
 * the app's providers or Tailwind theme variables.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: '2rem',
        }}
      >
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Something went wrong</h1>
        <p style={{ margin: 0, color: '#737373', fontSize: '0.875rem' }}>
          The application failed to start. Please try again.
        </p>
        <button
          onClick={reset}
          style={{
            cursor: 'pointer',
            borderRadius: '0.375rem',
            border: 'none',
            background: '#0066cc',
            color: '#ffffff',
            padding: '0.625rem 1rem',
            fontSize: '0.875rem',
            fontWeight: 500,
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
