'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth/client';
import { PRO_PLAN } from '@/lib/auth/plans';

interface UpgradeButtonProps {
  signedIn: boolean;
}

export function UpgradeButton({ signedIn }: UpgradeButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpgrade = async () => {
    if (!signedIn) {
      // Checkout needs an account to attach the subscription to.
      router.push('/sign-in');
      return;
    }

    setPending(true);
    setError(null);

    const result = await authClient.subscription.upgrade({
      plan: PRO_PLAN.name,
      successUrl: '/account',
      cancelUrl: '/pricing',
    });

    // A successful call redirects to Stripe, so reaching here means it failed.
    setPending(false);
    setError(
      result?.error?.message ?? 'Could not start checkout. Please try again.'
    );
  };

  return (
    <div className="space-y-2">
      <Button onClick={handleUpgrade} loading={pending} className="w-full">
        {signedIn ? `Upgrade to ${PRO_PLAN.label}` : 'Sign in to upgrade'}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
