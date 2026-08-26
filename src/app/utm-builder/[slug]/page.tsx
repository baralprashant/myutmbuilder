import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { UtmForm } from '@/components/utm/utm-form';
import { MacroTable } from '@/components/utm/macro-table';
import { PLATFORMS, type Platform } from '@/lib/platforms';
import { siteConfig } from '@/lib/site';

/** "meta" becomes "/utm-builder/meta-ads". */
function slugFor(platform: Platform): string {
  return `${platform.id}-ads`;
}

function platformForSlug(slug: string): Platform | undefined {
  return PLATFORMS.find((platform) => slugFor(platform) === slug);
}

export function generateStaticParams() {
  return PLATFORMS.map((platform) => ({ slug: slugFor(platform) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const platform = platformForSlug(slug);

  if (!platform) return {};

  const title = `UTM Builder for ${platform.name}`;
  const description = `Build ${platform.name} campaign URLs with the correct dynamic macros, and check the GA4 channel your traffic will land in before launch.`;

  return {
    title,
    description,
    alternates: { canonical: `/utm-builder/${slug}` },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: `/utm-builder/${slug}`,
    },
  };
}

export default async function PlatformPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const platform = platformForSlug(slug);

  if (!platform) notFound();

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">
          UTM Builder for {platform.name}
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          {platform.inlineMacros
            ? `Insert ${platform.name} dynamic macros straight into your campaign URL. They stay as literal text instead of being percent-encoded, so ${platform.name} can substitute them at click time.`
            : `${platform.name} resolves dynamic values in Campaign Manager rather than in the URL itself. Build your static UTMs here, then map the dynamic ones in your tracking parameters.`}
        </p>
      </header>

      <UtmForm initialPlatform={platform} />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          {platform.name} macro reference
        </h2>
        <MacroTable platform={platform} />
        <p className="text-sm text-muted-foreground">
          Source:{' '}
          <a
            href={platform.docsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            official {platform.name} documentation
          </a>
          .
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">
          Things that catch people out
        </h2>
        <ul className="space-y-3">
          {platform.notes.map((note) => (
            <li
              key={note.message}
              className="rounded-md border border-border bg-muted/50 p-4 text-sm text-muted-foreground"
            >
              {note.message}
            </li>
          ))}
          <li className="rounded-md border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
            A paid medium on its own does not create a Paid channel in GA4. The
            source has to be one GA4 recognises as a search, social, video or
            shopping site, otherwise the session is reported as Unassigned.
          </li>
        </ul>
      </section>
    </div>
  );
}
