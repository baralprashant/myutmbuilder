import Link from 'next/link';
import { siteConfig } from '@/lib/site';
import { isAuthConfigured } from '@/lib/auth/env';
import { Nav } from './nav';
import { AuthLink } from './auth-link';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <svg
              aria-hidden="true"
              className="h-6 w-6 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
            <span className="font-semibold">{siteConfig.name}</span>
          </Link>
          <Nav />
        </div>
        <div className="flex items-center gap-2">
          {isAuthConfigured() && <AuthLink />}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
