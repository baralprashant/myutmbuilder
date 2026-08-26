import Link from 'next/link';

/**
 * Shown when a deployment has not configured accounts. The free tool still
 * works, so this explains rather than errors.
 */
export function AuthDisabled() {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-lg border border-border p-6 text-center">
      <h1 className="text-xl font-semibold">Accounts are not enabled</h1>
      <p className="text-sm text-muted-foreground">
        This deployment runs as a browser-only tool. Everything you build is
        saved in this browser, and no account is needed.
      </p>
      <Link
        href="/"
        className="inline-flex h-10 items-center justify-center rounded-md border border-border px-4 text-sm font-medium transition-colors hover:bg-muted"
      >
        Back to the builder
      </Link>
    </div>
  );
}
