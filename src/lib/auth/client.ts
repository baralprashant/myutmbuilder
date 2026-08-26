'use client';

// The React entry point, not 'better-auth/client'. The generic client exposes
// the session as a nanostores atom; this one exposes useSession as a real
// React hook, which is what the header needs.
import { createAuthClient } from 'better-auth/react';
import { stripeClient } from '@better-auth/stripe/client';
import { siteConfig } from '@/lib/site';

export const authClient = createAuthClient({
  baseURL: siteConfig.url,
  plugins: [stripeClient({ subscription: true })],
});

// signUp is intentionally absent: Google is the only sign-in method, so
// creating an account and signing in are the same call.
export const { signIn, signOut, useSession } = authClient;
