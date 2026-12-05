import Link from 'next/link';

import { footerNav, site } from '@/lib/site';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-mist/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A small, fast tool for previewing public Instagram Reels and downloading media you own
              or have permission to save.
            </p>
            <p className="mt-4 text-xs leading-relaxed text-muted/90">
              Reel Downloader is an independent project and is not affiliated with, endorsed by, or
              sponsored by Instagram or Meta.
            </p>
            <p className="mt-3 text-xs text-muted">
              Give suggestions &amp; feedback:{' '}
              <a
                href="https://www.instagram.com/the.sanjeet001?hvrq=MWdqaXZ3b2h4ZTBj"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
              >
                @the.sanjeet001 on Instagram
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerNav.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
                  {group.title}
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.href}`}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted transition-colors hover:text-brand-strong"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>Only download media you own or have permission to save.</p>
        </div>
      </div>
    </footer>
  );
}
