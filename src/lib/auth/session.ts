import { and, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { subscription } from '@/db/schema';
import { auth } from './config';
import { PRO_PLAN } from './plans';

/** Stripe statuses that should unlock paid features. */
const ENTITLED_STATUSES = ['active', 'trialing'] as const;

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export async function getSessionUser(
  headers: Headers
): Promise<SessionUser | null> {
  if (!auth) return null;

  const session = await auth.api.getSession({ headers });
  if (!session?.user) return null;

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
  };
}

/**
 * Entitlement is read from the subscription table rather than trusting a
 * client claim. Better Auth's Stripe plugin keeps that table current from
 * webhooks.
 */
export async function hasProAccess(userId: string): Promise<boolean> {
  const rows = await db
    .select({ id: subscription.id })
    .from(subscription)
    .where(
      and(
        eq(subscription.referenceId, userId),
        eq(subscription.plan, PRO_PLAN.name),
        inArray(subscription.status, [...ENTITLED_STATUSES])
      )
    )
    .limit(1);

  return rows.length > 0;
}

/**
 * True when the account has ever had a subscription, in any state.
 *
 * Entitlement deliberately excludes past_due and canceled, but the billing
 * portal must not: a customer whose card failed loses Pro access and is
 * precisely the person who needs to open the portal and fix it.
 */
export async function hasBillingHistory(userId: string): Promise<boolean> {
  const rows = await db
    .select({ id: subscription.id })
    .from(subscription)
    .where(eq(subscription.referenceId, userId))
    .limit(1);

  return rows.length > 0;
}

export type AccessResult =
  | { ok: true; user: SessionUser }
  | { ok: false; status: 401 | 402 | 503; error: string };

/**
 * Gate for every cloud sync endpoint: accounts must be configured, the caller
 * must be signed in, and they must hold an active subscription.
 */
export async function requirePro(headers: Headers): Promise<AccessResult> {
  if (!auth) {
    return {
      ok: false,
      status: 503,
      error: 'Accounts are not enabled on this deployment.',
    };
  }

  const user = await getSessionUser(headers);
  if (!user) {
    return { ok: false, status: 401, error: 'Sign in to sync your links.' };
  }

  if (!(await hasProAccess(user.id))) {
    return {
      ok: false,
      status: 402,
      error: 'Cloud sync is part of Pro. Upgrade to sync across devices.',
    };
  }

  return { ok: true, user };
}
