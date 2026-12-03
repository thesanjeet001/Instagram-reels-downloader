'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { primaryNav } from '@/lib/site';
import { CloseIcon, MenuIcon } from './Icons';
import { Logo } from './Logo';

interface AccountControlProps {
  signedIn: boolean;
  className: string;
}

/** Sign in / sign out control; sign-out is a plain form post, needs no JS. */
function AccountControl({ signedIn, className }: AccountControlProps) {
  if (!signedIn) {
    return (
      <Link href="/login" className={className}>
        Sign in
      </Link>
    );
  }

  return (
    <form action="/api/auth/logout" method="post" className="contents">
      <button type="submit" className={className}>
        Sign out
      </button>
    </form>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Read the session state in the browser so every page can stay static.
  useEffect(() => {
    let active = true;

    fetch('/api/auth/status', { headers: { accept: 'application/json' } })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { signedIn?: unknown } | null) => {
        if (active) setSignedIn(data?.signedIn === true);
      })
      .catch(() => {
        /* The control simply stays hidden when the check fails. */
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <div className="ml-auto flex items-center gap-2">
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {primaryNav.map((item) => {
                const isActive = item.href === pathname;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={`inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                        isActive ? 'bg-mist text-brand-strong' : 'text-ink-soft hover:bg-mist hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {signedIn !== null ? (
            <div className="hidden md:block">
              <AccountControl
                signedIn={signedIn}
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-ink-soft transition-colors hover:bg-mist hover:text-ink"
              />
            </div>
          ) : null}

          <button
            type="button"
            className="inline-grid h-10 w-10 place-items-center rounded-lg border border-line text-ink-soft transition-colors hover:bg-mist md:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-line bg-white shadow-[0_18px_40px_-28px_rgba(20,10,60,0.5)] md:hidden"
        >
          <nav aria-label="Mobile" className="mx-auto w-full max-w-6xl px-4 py-3">
            <ul className="flex flex-col">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex h-12 items-center rounded-lg px-3 text-[0.95rem] font-medium text-ink-soft transition-colors hover:bg-mist hover:text-ink"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}

              {signedIn !== null ? (
                <li>
                  <AccountControl
                    signedIn={signedIn}
                    className="flex h-12 w-full items-center rounded-lg px-3 text-left text-[0.95rem] font-medium text-ink-soft transition-colors hover:bg-mist hover:text-ink"
                  />
                </li>
              ) : null}
            </ul>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
