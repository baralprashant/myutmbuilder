import Link from 'next/link';
import { UtmForm } from '@/components/utm/utm-form';
import { PLATFORMS } from '@/lib/platforms';

export default function HomePage() {
  return (
    <div className="space-y-10">
      <header className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          UTM links that survive your ad platform
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Most builders percent-encode dynamic macros, which stops Meta, Google
          and TikTok substituting them at click time. This one keeps them
          literal, preserves the case TikTok requires, and tells you which GA4
          channel your traffic will land in before you spend anything.
        </p>

        <p className="text-sm font-medium" id="platform-guides-label">
          Platform guides and macro references
        </p>
        <nav
          aria-labelledby="platform-guides-label"
          className="flex flex-wrap gap-2"
        >
          {PLATFORMS.map((platform) => (
            <Link
              key={platform.id}
              href={`/utm-builder/${platform.id}-ads`}
              className="rounded-md border border-border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
            >
              {platform.name}
            </Link>
          ))}
        </nav>
      </header>

      <UtmForm />

      <section className="grid gap-6 sm:grid-cols-3">
        <div className="space-y-2">
          <h2 className="font-semibold">Macros stay literal</h2>
          <p className="text-sm text-muted-foreground">
            <code className="font-mono text-xs">
              {'{{campaign.name}}'}
            </code>{' '}
            reaches your ad platform intact rather than as{' '}
            <code className="font-mono text-xs">%7B%7B</code>, so the
            substitution actually happens.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold">GA4 channel check</h2>
          <p className="text-sm text-muted-foreground">
            A medium of{' '}
            <code className="font-mono text-xs">newsletter</code> silently lands
            in Unassigned. You get told before launch, with the value to use
            instead.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold">Bulk without the spreadsheet</h2>
          <p className="text-sm text-muted-foreground">
            Generate every combination of URLs, sources, mediums and campaigns
            in one pass, then export as CSV.{' '}
            <Link href="/bulk" className="underline underline-offset-2">
              Try bulk mode
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
