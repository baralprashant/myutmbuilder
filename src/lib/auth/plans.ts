/**
 * The single paid tier. Kept in one place so UI and billing cannot disagree.
 *
 * Every line here must name something the code actually gates. Cloud sync is
 * the only Pro-gated capability (`requirePro` in lib/auth/session.ts), so it is
 * the only thing listed. Advertising limits that are not enforced is worse than
 * a short list: it invites refunds.
 */
export const PRO_PLAN = {
  name: 'pro',
  label: 'Pro',
  priceLabel: '$19',
  interval: 'month',
  summary: 'Your links and presets on every machine you work from.',
  features: [
    'Cloud sync across every device',
    'Your links and presets survive a cleared browser',
    'Sign in on a client machine and keep your conventions',
    'Everything in Free, unchanged',
  ],
} as const;

/** What the free tier gets, shown on the pricing page. */
export const FREE_PLAN = {
  label: 'Free',
  priceLabel: '$0',
  summary: 'The whole builder, no account needed.',
  features: [
    'Every ad platform macro',
    'GA4 channel validation',
    'Bulk generation up to 1,000 URLs',
    'CSV export',
    'Saved links and presets in this browser',
  ],
} as const;
