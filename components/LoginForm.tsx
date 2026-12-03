'use client';

import { useCallback, useId, useRef, useState, type FormEvent } from 'react';

import { AlertIcon, ArrowRightIcon, SpinnerIcon } from './Icons';

type Status = 'idle' | 'loading' | 'error';

const GENERIC_ERROR = 'Something went wrong while signing in. Please try again.';
const NETWORK_ERROR = 'We could not reach the server. Check your connection and try again.';

export function LoginForm({ next }: { next: string }) {
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();

  const isLoading = status === 'loading';

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isLoading) return;

      const value = password.trim();

      if (value.length === 0) {
        setStatus('error');
        setMessage('Enter the site access password to continue.');
        inputRef.current?.focus();
        return;
      }

      setStatus('loading');
      setMessage(null);

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ password: value }),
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
    },
    [isLoading, next, password],
  );

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={isLoading} className="mt-6">
      <label htmlFor="access-password" className="block text-sm font-semibold text-ink">
        Access password
      </label>

      <input
        ref={inputRef}
        id="access-password"
        name="password"
        type="password"
        autoComplete="current-password"
        enterKeyHint="go"
        placeholder="Enter the site access password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          if (status === 'error') setStatus('idle');
          setMessage(null);
        }}
        aria-invalid={status === 'error' ? true : undefined}
        aria-describedby={status === 'error' && message ? errorId : undefined}
        className={`mt-2 h-12 w-full rounded-xl border bg-white px-3.5 text-[15px] text-ink outline-none transition-colors placeholder:text-muted/80 focus:ring-4 ${
          status === 'error'
            ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
            : 'border-line focus:border-brand focus:ring-brand/15'
        }`}
      />

      <button
        type="submit"
        disabled={isLoading}
        className="btn-gradient mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(91,33,182,0.85)] transition-[filter,transform] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoading ? (
          <>
            <SpinnerIcon className="h-4 w-4 animate-spin" />
            Signing in…
          </>
        ) : (
          <>
            Continue
            <ArrowRightIcon className="h-4 w-4" />
          </>
        )}
      </button>

      {status === 'error' && message ? (
        <p
          id={errorId}
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm leading-relaxed text-red-700"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{message}</span>
        </p>
      ) : null}
    </form>
  );
}
