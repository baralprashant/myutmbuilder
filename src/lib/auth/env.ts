/**
 * Phase 4 is additive: the free tier runs entirely in the browser and must keep
 * working when none of these are configured. Every auth and billing surface
 * checks these first and degrades instead of throwing.
 */

export const authEnv = {
  secret: process.env.BETTER_AUTH_SECRET,
  databaseUrl: process.env.DATABASE_URL,
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  stripeProPriceId: process.env.STRIPE_PRO_PRICE_ID,
} as const;

/**
 * Google is the only sign-in method, so its credentials are as required as the
 * secret and the database. Configuring auth without them would produce an app
 * with a sign-in page and no way to sign in.
 */
export function isAuthConfigured(): boolean {
  return Boolean(
    authEnv.secret &&
      authEnv.databaseUrl &&
      authEnv.googleClientId &&
      authEnv.googleClientSecret
  );
}

/** Billing additionally requires Stripe credentials and a price. */
export function isBillingConfigured(): boolean {
  return (
    isAuthConfigured() &&
    Boolean(
      authEnv.stripeSecretKey &&
        authEnv.stripeWebhookSecret &&
        authEnv.stripeProPriceId
    )
  );
}
