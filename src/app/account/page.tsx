import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AccountActions } from '@/components/auth/account-actions';
import { AuthDisabled } from '@/components/auth/auth-disabled';
import { SyncPanel } from '@/components/auth/sync-panel';
import { isAuthConfigured, isBillingConfigured } from '@/lib/auth/env';
import {
  getSessionUser,
  hasBillingHistory,
  hasProAccess,
} from '@/lib/auth/session';
import { PRO_PLAN } from '@/lib/auth/plans';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Account',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  if (!isAuthConfigured()) return <AuthDisabled />;

  const user = await getSessionUser(await headers());
  if (!user) redirect('/sign-in');

  const [isPro, billingHistory] = await Promise.all([
    hasProAccess(user.id),
    hasBillingHistory(user.id),
  ]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Account</h1>
        <p className="text-muted-foreground">{user.email}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant={isPro ? 'success' : 'outline'}>
              {isPro ? PRO_PLAN.label : 'Free'}
            </Badge>
            {!isPro && (
              <Link
                href="/pricing"
                className="text-sm underline underline-offset-2 hover:text-foreground"
              >
                Compare plans
              </Link>
            )}
          </div>

          <AccountActions
            canManageBilling={isBillingConfigured() && billingHistory}
          />
        </CardContent>
      </Card>

      <SyncPanel isPro={isPro} />
    </div>
  );
}
