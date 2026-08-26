import Link from 'next/link';
import { siteConfig } from '@/lib/site';
import { PLATFORMS } from '@/lib/platforms';

const legalLinks = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/pricing', label: 'Pricing' },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="container mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div className="space-y-2">
          <p className="font-semibold">{siteConfig.name}</p>
          <p className="text-sm text-muted-foreground">
            Campaign URLs that keep their macros literal, checked against GA4
            channel rules before you spend.
          </p>
        </div>

        <nav aria-label="Platform builders" className="space-y-2">
          <p className="text-sm font-medium">Builders</p>
          <ul className="space-y-1">
            {PLATFORMS.map((platform) => (
              <li key={platform.id}>
                <Link
                  href={`/utm-builder/${platform.id}-ads`}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {platform.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="About" className="space-y-2">
          <p className="text-sm font-medium">About</p>
          <ul className="space-y-1">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
