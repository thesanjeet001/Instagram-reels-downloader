import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { DeveloperBadge } from '@/components/DeveloperBadge';
import { LoginForm } from '@/components/LoginForm';
import { GoogleSignIn } from '@/components/GoogleSignIn';
import { CheckIcon, InfoIcon } from '@/components/Icons';
import { safeNextPath } from '@/lib/auth-token';
import {
  isGoogleLoginEnabled,
  isLoggedIn,
  isLoginEnabled,
  isPasswordLoginEnabled,
} from '@/lib/session';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Sign in',
  description:
    'Enter the site access password once and this browser stays signed in, so you can preview and download Reels without signing in again.',
  alternates: { canonical: '/login' },
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (!isLoginEnabled()) redirect('/');
  if (await isLoggedIn()) redirect('/');

  const params = await searchParams;
  const next = safeNextPath(params.next);
  const googleEnabled = isGoogleLoginEnabled();
  const passwordEnabled = isPasswordLoginEnabled();

  return (
    <div className="hero-surface border-b border-line/80">
      <div className="mx-auto w-full max-w-md px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
        <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1 text-[11px] font-semibold text-brand-strong shadow-sm sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
          One-time access login
        </p>

        <h1 className="animate-fade-up-1 mt-5 font-display text-[1.875rem] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
          Sign in once, stay signed in
        </h1>

        <p className="animate-fade-up-2 mt-3 text-[0.975rem] leading-relaxed text-muted">
          {googleEnabled
            ? 'Sign in with Google to use the Reel downloader. This browser is remembered for about a year, so you will not be asked again on this device.'
            : 'Enter the site access password to use the Reel downloader. This browser is remembered for about a year, so you will not be asked again on this device.'}
        </p>

        <div className="animate-fade-up-2">
          <DeveloperBadge compact />
        </div>

        {googleEnabled ? <GoogleSignIn next={next} /> : null}

        {googleEnabled && passwordEnabled ? (
          <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
            or use the access password
            <span className="h-px flex-1 bg-line" aria-hidden="true" />
          </div>
        ) : null}

        {passwordEnabled ? <LoginForm next={next} /> : null}

        <ul className="mt-6 space-y-2.5 text-sm text-ink-soft">
          {[
            googleEnabled
              ? 'Your Google account is used only to confirm access. No Instagram login is involved.'
              : 'No account, email address or Instagram password is needed.',
            'The session is checked on the server and never stored in a database.',
            'Sign out any time from the header to end the session early.',
          ].map((item) => (
            <li key={item} className="flex gap-2.5">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-line bg-mist/60 px-4 py-3.5">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <p className="text-sm leading-relaxed text-ink-soft">
            The access password belongs to this website, not to Instagram. {site.name} is an
            independent project and is not affiliated with Instagram or Meta.
          </p>
        </div>

        <p className="mt-6 text-sm text-muted">
          Looking for the guide first?{' '}
          <Link
            href="/how-to-use"
            className="font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
          >
            Read how to download a Reel
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
