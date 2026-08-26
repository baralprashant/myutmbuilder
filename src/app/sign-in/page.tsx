import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { GoogleSignIn } from '@/components/auth/google-sign-in';
import { AuthDisabled } from '@/components/auth/auth-disabled';
import { isAuthConfigured } from '@/lib/auth/env';
import { getSessionUser } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: false },
};

export default async function SignInPage() {
  if (!isAuthConfigured()) return <AuthDisabled />;

  // Someone already signed in has nothing to do here.
  const user = await getSessionUser(await headers());
  if (user) redirect('/account');

  return <GoogleSignIn />;
}
