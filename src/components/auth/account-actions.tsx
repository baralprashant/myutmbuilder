'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth/client';

interface AccountActionsProps {
  /**
   * Shown to anyone with a subscription record, including past_due and
   * canceled. Those users have lost Pro access and still need the portal to
   * update a card or resubscribe.
   */
  canManageBilling: boolean;
}

export function AccountActions({ canManageBilling }: AccountActionsProps) {
  const router = useRouter();
  const [pending, setPending] = useState<'portal' | 'signout' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setPending('signout');
    await authClient.signOut();
    setPending(null);
    router.push('/');
    router.refresh();
  };

  const handleBillingPortal = async () => {
    setPending('portal');
    setError(null);

    const result = await authClient.subscription.billingPortal({
      returnUrl: '/account',
    });

    // On success the browser is redirected to Stripe.
    setPending(null);
    setError(
      result?.error?.message ?? 'Could not open the billing portal. Try again.'
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {canManageBilling && (
          <Button
            variant="outline"
            onClick={handleBillingPortal}
            loading={pending === 'portal'}
          >
            Manage billing
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={handleSignOut}
          loading={pending === 'signout'}
        >
          Sign out
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
