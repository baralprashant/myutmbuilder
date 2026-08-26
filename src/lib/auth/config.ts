import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { stripe as stripePlugin } from '@better-auth/stripe';
import Stripe from 'stripe';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { siteConfig } from '@/lib/site';
import { PRO_PLAN } from './plans';
import { authEnv, isAuthConfigured, isBillingConfigured } from './env';

/**
 * Pinned to the version the installed Stripe SDK ships with. Letting it drift
 * from the SDK produces type errors and silently different API behaviour.
 */
const STRIPE_API_VERSION = '2026-07-29.dahlia' as const;

function buildPlugins(): NonNullable<BetterAuthOptions['plugins']> {
  if (!isBillingConfigured()) return [];

  const stripeClient = new Stripe(authEnv.stripeSecretKey as string, {
    apiVersion: STRIPE_API_VERSION,
  });

  return [
    stripePlugin({
      stripeClient,
      stripeWebhookSecret: authEnv.stripeWebhookSecret as string,
      // A Stripe customer is created at sign-up so the billing portal works
      // before the first subscription exists.
      createCustomerOnSignUp: true,
      subscription: {
        enabled: true,
        plans: [
          {
            name: PRO_PLAN.name,
            priceId: authEnv.stripeProPriceId as string,
          },
        ],
      },
    }),
  ];
}

function createAuth() {
  return betterAuth({
    appName: siteConfig.name,
    secret: authEnv.secret,
    baseURL: siteConfig.url,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema,
    }),
    // Google is the only sign-in method. No passwords are stored, so there is
    // nothing to reset and no email provider is needed to run accounts safely.
    // Google also returns an already-verified email address.
    emailAndPassword: { enabled: false },
    socialProviders: {
      google: {
        clientId: authEnv.googleClientId as string,
        clientSecret: authEnv.googleClientSecret as string,
        // Media buyers routinely hold a personal and one or more client
        // Google accounts. Always asking which one avoids silently signing
        // them in as whoever the browser saw last.
        prompt: 'select_account',
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 60 * 5 },
    },
    // Only these origins may perform authenticated requests. Both hostnames
    // are listed because Vercel serves the apex and the www variant.
    trustedOrigins: [siteConfig.url, siteConfig.url.replace('://', '://www.')],
    // Better Auth enables rate limiting in production by default. It is set
    // explicitly here so starting an OAuth flow is far tighter than the global
    // allowance. There are no passwords to stuff, but an unbounded redirect
    // endpoint is still worth capping.
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/social': { window: 60, max: 10 },
      },
    },
    advanced: {
      database: { generateId: () => crypto.randomUUID() },
    },
    plugins: buildPlugins(),
  });
}

export type Auth = ReturnType<typeof createAuth>;

/**
 * Null when accounts are not configured, which is the default for the free
 * tier. Callers must handle that rather than assuming an instance exists.
 */
export const auth: Auth | null = isAuthConfigured() ? createAuth() : null;
