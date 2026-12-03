'use client';

import { useCallback, useState } from 'react';

import { AlertIcon, SpinnerIcon } from './Icons';

type Status = 'idle' | 'loading' | 'error';

const NETWORK_ERROR = 'We could not reach the server after Google sign-in. Please try again.';
const GENERIC_ERROR = 'Google sign-in could not be completed. Please try again.';

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.86c2.26-2.09 3.56-5.17 3.56-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.28a12 12 0 0 0 0 10.76l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.36.61 4.61 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l3.99 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function GoogleSignIn({ next }: { next: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const isLoading = status === 'loading';

  const handleClick = useCallback(async () => {
    if (isLoading) return;

    setStatus('loading');
    setMessage(null);

    // The Firebase SDK is loaded only when this button is used.
    const { signInWithGoogle } = await import('@/lib/firebase-client');
    const result = await signInWithGoogle();

    if (!result.ok) {
      setStatus('error');
      setMessage(result.message);
      return;
    }

    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ idToken: result.idToken }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: { message?: string } }
        | null;

      if (response.ok && data?.ok === true) {
        // Full reload so every server component sees the new session cookie.
        window.location.assign(next);
        return;
      }

      setStatus('error');
      setMessage(data?.error?.message ?? GENERIC_ERROR);
    } catch {
      setStatus('error');
      setMessage(NETWORK_ERROR);
    }
  }, [isLoading, next]);

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-white px-4 text-[15px] font-semibold text-ink shadow-[0_1px_2px_rgba(16,12,40,0.05)] transition-colors hover:bg-mist active:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? (
          <>
            <SpinnerIcon className="h-4 w-4 animate-spin text-brand" />
            Signing in with Google…
          </>
        ) : (
          <>
            <GoogleIcon className="h-5 w-5" />
            Continue with Google
          </>
        )}
      </button>

      {status === 'error' && message ? (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-relaxed text-red-700"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{message}</span>
        </p>
      ) : null}

      <p className="mt-2.5 text-center text-[11px] leading-relaxed text-muted">
        Google sign-in is used only to confirm you may use this site. No Instagram credentials are
        involved.
      </p>
    </div>
  );
}
