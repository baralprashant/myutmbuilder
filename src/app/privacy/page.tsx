import type { Metadata } from 'next';
import { siteConfig } from '@/lib/site';
import { LegalPage, LegalSection } from '@/components/layout/legal-page';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `How ${siteConfig.name} handles your data.`,
  alternates: { canonical: '/privacy' },
};

/**
 * Google requires a reachable privacy policy URL before an OAuth consent
 * screen can be published, and it has to describe what is actually collected.
 * Every claim below matches the schema in src/db and the storage module.
 */
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="25 August 2026">
      <LegalSection title="The short version">
        <p>
          You can use the entire builder without an account and without sending
          us anything. If you choose to sign in, we store your name, email
          address and the links you ask us to sync. We do not sell your data and
          we do not share it for advertising.
        </p>
      </LegalSection>

      <LegalSection title="Using the tool without an account">
        <p>
          Links, presets and history are saved in your own browser using local
          storage. That data never leaves your device, and we cannot read it.
          Clearing your browser data deletes it permanently, and we hold no copy
          to restore.
        </p>
      </LegalSection>

      <LegalSection title="What we collect when you sign in">
        <p>Signing in uses Google. From Google we receive:</p>
        <ul>
          <li>Your name</li>
          <li>Your email address</li>
          <li>Your Google profile picture URL</li>
        </ul>
        <p>
          We never receive your Google password. We request only basic profile
          and email access, and no permission to read your Gmail, Drive,
          Calendar, or Google Ads data.
        </p>
        <p>We also store, to keep you signed in and to support the service:</p>
        <ul>
          <li>A session token, its expiry, your IP address and browser user agent</li>
          <li>
            Any UTM links and presets you sync, including the destination URLs
            and campaign names they contain
          </li>
          <li>
            Your subscription status and Stripe customer identifier, if you
            subscribe
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Payments">
        <p>
          Subscriptions are processed by Stripe. Card details are entered on
          Stripe&apos;s systems and never reach our servers. We store only the
          identifiers and subscription status Stripe reports back to us. Stripe
          processes that payment data under its own privacy policy.
        </p>
      </LegalSection>

      <LegalSection title="Analytics">
        <p>
          We use Google Analytics 4 to understand which features get used. It
          records page views and product events such as which ad platform was
          selected, and it sets cookies in your browser to recognise returning
          visits. It is loaded only when analytics is configured.
        </p>
        <p>
          Google processes this data as our service provider, and also for its
          own purposes under its own privacy policy. We do not enable Google
          Signals or ads personalisation, so your activity here is not used to
          build advertising audiences. We never send your campaign URLs, UTM
          values or saved links to Google; only the event names and the small
          set of properties listed above leave your browser.
        </p>
        <p>
          You can opt out with Google&apos;s{' '}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noreferrer"
          >
            browser add-on
          </a>
          , or by blocking analytics in your browser. The builder works exactly
          the same either way.
        </p>
      </LegalSection>

      <LegalSection title="Who else processes your data">
        <ul>
          <li>Vercel, for hosting and request logs</li>
          <li>Neon, for the database</li>
          <li>Google, for sign-in and analytics</li>
          <li>Stripe, for payments</li>
        </ul>
        <p>
          These are service providers acting on our behalf. We do not sell
          personal data to anyone.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          Account data is kept while your account exists. Sessions expire after
          30 days. When you delete your account, your links and presets are
          deleted along with it, because they are removed automatically with the
          account record.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          You can ask us for a copy of your data, ask us to correct it, or ask
          us to delete your account and everything attached to it. Email{' '}
          <a href="mailto:hello@utmmacro.com">hello@utmmacro.com</a> and we will
          action it within 30 days. If you are in the UK or EU you also have the
          right to complain to your data protection authority.
        </p>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          We set a session cookie when you sign in. It is required for the
          service to work and is not used for advertising. No cookies are set
          for visitors who do not sign in, beyond what analytics needs when it
          is enabled.
        </p>
      </LegalSection>

      <LegalSection title="Children">
        <p>
          This is a tool for advertising professionals and is not directed at
          anyone under 16. We do not knowingly collect their data.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          If this policy changes materially, including any change of ownership
          of the service, we will notify signed-in users by email before the
          change takes effect. Questions go to{' '}
          <a href="mailto:hello@utmmacro.com">hello@utmmacro.com</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
