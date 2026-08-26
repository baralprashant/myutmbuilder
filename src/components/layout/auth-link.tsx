'use client';

import Link from 'next/link';
import { useSession } from '@/lib/auth/client';

/**
 * Deliberately a client component. Reading the session on the server would
 * force every page, including the prerendered platform pages, to render
 * dynamically and lose their static output.
 */
export function AuthLink() {
  const { data: session, isPending } = useSession();

  // Render nothing rather than guess. Showing "Sign in" and then swapping it
  // to "Account" a moment later reads as a bug.
  if (isPending) return null;

  const signedIn = Boolean(session?.user);

  return (
    <Link
      href={signedIn ? '/account' : '/sign-in'}
      className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {signedIn ? 'Account' : 'Sign in'}
    </Link>
  );
}
