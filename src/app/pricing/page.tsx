import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UpgradeButton } from '@/components/auth/upgrade-button';
import { FREE_PLAN, PRO_PLAN } from '@/lib/auth/plans';
import { isBillingConfigured } from '@/lib/auth/env';
import { getSessionUser, hasProAccess } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'The builder is free. Pro adds cloud sync across devices for $19 a month.',
  alternates: { canonical: '/pricing' },
};

function PlanCard({
  title,
  price,
  interval,
  summary,
  features,
  children,
}: {
  title: string;
  price: string;
  interval?: string;
  summary: string;
  features: readonly string[];
  children?: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-3xl font-bold">
          {price}
          {interval && (
            <span className="text-base font-normal text-muted-foreground">
              {' '}
              per {interval}
            </span>
          )}
        </p>
        <p className="text-sm text-muted-foreground">{summary}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-sm text-muted-foreground">
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        {children}
      </CardContent>
    </Card>
  );
}

export default async function PricingPage() {
  const requestHeaders = await headers();
  const user = await getSessionUser(requestHeaders);
  const isPro = user ? await hasProAccess(user.id) : false;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Pricing</h1>
        <p className="max-w-2xl text-muted-foreground">
          Every builder feature is free, including all platform macros, GA4
          validation, bulk generation and CSV export. There are no limits to
          unlock. Pro exists for one reason: keeping your links and presets on
          more than one machine.
        </p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        <PlanCard
          title={FREE_PLAN.label}
          price={FREE_PLAN.priceLabel}
          summary={FREE_PLAN.summary}
          features={FREE_PLAN.features}
        >
          <p className="text-sm text-muted-foreground">
            No account required.
          </p>
        </PlanCard>

        <PlanCard
          title={PRO_PLAN.label}
          price={PRO_PLAN.priceLabel}
          interval={PRO_PLAN.interval}
          summary={PRO_PLAN.summary}
          features={PRO_PLAN.features}
        >
          {!isBillingConfigured() ? (
            <p className="text-sm text-muted-foreground">
              Billing is not enabled on this deployment.
            </p>
          ) : isPro ? (
            <p className="text-sm font-medium">
              You are on Pro. Manage it from your account.
            </p>
          ) : (
            <UpgradeButton signedIn={Boolean(user)} />
          )}
        </PlanCard>
      </div>
    </div>
  );
}
