'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the digest in the console so a server log can be matched up.
    console.error('Unhandled application error', error.digest ?? error.message);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-20 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Something broke</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        This page could not be loaded
      </h1>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
        A temporary problem stopped this page from rendering. Try again, and if it keeps happening
        let us know through the contact page.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="btn-gradient inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-white px-5 text-sm font-semibold text-ink-soft transition-colors hover:bg-mist"
        >
          Back to the downloader
        </Link>
      </div>
    </div>
  );
}
