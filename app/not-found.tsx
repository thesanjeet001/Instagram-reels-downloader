import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'The page you were looking for does not exist.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-20 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">404</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        We could not find that page
      </h1>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
        The link may be old or mistyped. You can head back to the downloader, or read how the tool
        works.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Link
          href="/"
          className="btn-gradient inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
        >
          Go to the downloader
        </Link>
        <Link
          href="/how-to-use"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink-soft transition-colors hover:bg-mist"
        >
          How to download a Reel
        </Link>
      </div>
    </div>
  );
}
