'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';

import { parseInstagramReelUrl } from '@/lib/instagram';
import {
  DOWNLOAD_UNAVAILABLE_MESSAGE,
  type DownloadOffer,
  type PreviewResponse,
  type ReelPreview,
} from '@/lib/types';

import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  ClipboardIcon,
  CloseIcon,
  DownloadIcon,
  ExternalLinkIcon,
  InfoIcon,
  LinkIcon,
  SpinnerIcon,
} from './Icons';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface PreviewState {
  reel: ReelPreview;
  download: DownloadOffer;
}

const NETWORK_ERROR = 'We could not reach the server. Check your connection and try again.';
const GENERIC_ERROR = 'Something went wrong while checking that link. Please try again.';
const TIMEOUT_ERROR = 'That request took too long. Please try again in a moment.';

function formatSize(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;

  const megabytes = bytes / (1024 * 1024);
  if (megabytes >= 1) return `${megabytes >= 10 ? Math.round(megabytes) : megabytes.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function ReelDownloader() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<PreviewState | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isLoading = status === 'loading';

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (status === 'success') resultRef.current?.focus();
  }, [status]);

  // Debounced, non-aggressive inline validation while typing.
  useEffect(() => {
    const value = url.trim();

    if (value.length === 0) {
      setFieldError(null);
      return;
    }

    if (!/instagram\.com/i.test(value) && value.length < 18) return;

    const timer = window.setTimeout(() => {
      const parsed = parseInstagramReelUrl(value);
      setFieldError(parsed.ok ? null : parsed.message);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [url]);

  const handlePaste = useCallback(async () => {
    setHint(null);

    try {
      const text = await navigator.clipboard.readText();
      const trimmed = text.trim();

      if (!trimmed) {
        setHint('Your clipboard is empty. Copy the Reel link in Instagram first.');
        inputRef.current?.focus();
        return;
      }

      setUrl(trimmed);
      setFieldError(null);
      inputRef.current?.focus();
    } catch {
      setHint('Clipboard access was blocked by your browser. Press Ctrl/Cmd + V in the field instead.');
      inputRef.current?.focus();
    }
  }, []);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setUrl('');
    setStatus('idle');
    setFieldError(null);
    setErrorMessage(null);
    setResult(null);
    setHint(null);
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isLoading) return;

      const parsed = parseInstagramReelUrl(url);

      if (!parsed.ok) {
        setFieldError(parsed.message);
        setErrorMessage(parsed.message);
        setResult(null);
        setStatus('error');
        inputRef.current?.focus();
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('loading');
      setFieldError(null);
      setErrorMessage(null);
      setResult(null);
      setHint(null);

      const timeout = window.setTimeout(() => controller.abort(), 20_000);

      try {
        const response = await fetch('/api/preview', {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ url: parsed.kind === 'share' ? parsed.shareUrl : parsed.canonicalUrl }),
          signal: controller.signal,
        });

        const data = (await response.json().catch(() => null)) as PreviewResponse | null;

        if (!data) {
          setStatus('error');
          setErrorMessage(GENERIC_ERROR);
          return;
        }

        if (!response.ok || data.ok !== true) {
          setStatus('error');
          setErrorMessage(data.ok === false ? data.error.message : GENERIC_ERROR);
          return;
        }

        setResult({ reel: data.reel, download: data.download });
        setStatus('success');
      } catch (error) {
        setStatus('error');
        setErrorMessage(
          controller.signal.aborted && !(error instanceof TypeError) ? TIMEOUT_ERROR : NETWORK_ERROR,
        );
      } finally {
        window.clearTimeout(timeout);
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [isLoading, url],
  );

  const sizeLabel = result && result.download.available ? formatSize(result.download.sizeBytes) : null;

  return (
    <div className="mt-8">
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isLoading}
        className="rounded-2xl border border-line bg-white p-3 shadow-card sm:p-4"
      >
        <label htmlFor="reel-url" className="sr-only">
          Instagram Reel URL
        </label>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative w-full sm:flex-1">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
              <LinkIcon className="h-[18px] w-[18px]" />
            </span>
            <input
              ref={inputRef}
              id="reel-url"
              name="reel-url"
              type="url"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="go"
              placeholder="Paste Instagram Reel URL here..."
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setHint(null);
              }}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={fieldError ? 'reel-url-error' : 'reel-url-hint'}
              className={`h-12 w-full rounded-xl border bg-mist/60 pl-11 pr-3 text-[15px] text-ink outline-none transition-colors placeholder:text-muted/80 focus:bg-white focus:ring-4 ${
                fieldError
                  ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                  : 'border-line focus:border-brand focus:ring-brand/15'
              }`}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePaste}
              className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-mist active:bg-brand-soft sm:flex-none sm:px-3.5"
            >
              <ClipboardIcon className="h-4 w-4" />
              Paste
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={url.length === 0 && status === 'idle'}
              className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-mist active:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:px-3.5"
            >
              <CloseIcon className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>

        <div className="mt-2 min-h-5 px-1">
          {fieldError ? (
            <p id="reel-url-error" className="text-xs font-medium text-red-600">
              {fieldError}
            </p>
          ) : (
            <p id="reel-url-hint" className="text-xs text-muted">
              Works with public <span className="font-medium">instagram.com/reel/</span> links. No
              Instagram login required.
            </p>
          )}
          {hint ? <p className="mt-1 text-xs text-ink-soft">{hint}</p> : null}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-gradient mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-white shadow-[0_14px_30px_-16px_rgba(91,33,182,0.85)] transition-[filter,transform] duration-150 hover:shadow-[0_18px_34px_-16px_rgba(91,33,182,0.9)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <SpinnerIcon className="h-4 w-4 animate-spin" />
              Checking link…
            </>
          ) : (
            <>
              Get Reel
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {status === 'error' && errorMessage ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-red-800">We could not process that link</p>
            <p className="mt-0.5 text-sm leading-relaxed text-red-700">{errorMessage}</p>
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <>
          <p role="status" className="sr-only">
            Checking the Reel link…
          </p>
          <div
            aria-hidden="true"
            className="mt-4 animate-pulse rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
          >
            <div className="h-3 w-40 rounded bg-mist" />
            <div className="mx-auto mt-4 aspect-[9/16] w-full max-w-[220px] rounded-xl bg-mist sm:max-w-[260px]" />
            <div className="mt-4 h-11 w-full rounded-xl bg-mist" />
          </div>
        </>
      ) : null}

      {status === 'success' && result ? (
        <article
          ref={resultRef}
          tabIndex={-1}
          className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-brand-strong">
              <CheckIcon className="h-3 w-3" />
              Official Instagram embed
            </p>
            <p className="text-[11px] text-muted">
              Public post · preview served by {result.reel.providerName}
            </p>
          </div>

          <div className="mt-4 flex justify-center">
            <div
              className="w-full max-w-[220px] overflow-hidden rounded-xl border border-line bg-mist sm:max-w-[260px]"
              style={{ aspectRatio: '9 / 16' }}
            >
              <iframe
                src={result.reel.embedUrl}
                title="Instagram Reel preview"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
                allow="encrypted-media; picture-in-picture"
                className="h-full w-full border-0"
              />
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
            The preview comes from Instagram&apos;s own embed. If the frame stays blank, the post may
            be private or restricted — open it on Instagram instead.
          </p>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {result.download.available ? (
              <a
                href={result.download.downloadUrl}
                download={`instagram-reel-${result.reel.shortcode}.mp4`}
                className="btn-gradient inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-[0_14px_30px_-18px_rgba(91,33,182,0.9)]"
              >
                <DownloadIcon className="h-4 w-4" />
                Download MP4
                {sizeLabel ? <span className="font-normal text-white/80">· {sizeLabel}</span> : null}
              </a>
            ) : null}

            <a
              href={result.reel.canonicalUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-semibold text-ink-soft transition-colors hover:bg-mist"
            >
              <ExternalLinkIcon className="h-4 w-4" />
              Open on Instagram
            </a>
          </div>

          {result.download.available ? (
            <>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Signed download link for an authorized media file. It expires in 10 minutes;
                request the preview again if it expires. The browser saves the file to your
                Downloads folder automatically.
              </p>
              {result.download.demo ? (
                <p className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900">
                  <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    <strong className="font-semibold">Demo mode:</strong> the file is a bundled
                    sample clip, not the video shown above. Real downloads work the same way once
                    an authorized MP4 is registered for that Reel.
                  </span>
                </p>
              ) : null}
            </>
          ) : (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-line bg-mist/70 px-3.5 py-3">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <p className="text-sm leading-relaxed text-ink-soft">{DOWNLOAD_UNAVAILABLE_MESSAGE}</p>
            </div>
          )}
        </article>
      ) : null}

      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-muted sm:text-xs">
        <li className="flex items-center gap-1.5">
          <CheckIcon className="h-3.5 w-3.5 text-brand" />
          No Instagram login needed
        </li>
        <li className="flex items-center gap-1.5">
          <CheckIcon className="h-3.5 w-3.5 text-brand" />
          Nothing is stored on the server
        </li>
        <li className="flex items-center gap-1.5">
          <CheckIcon className="h-3.5 w-3.5 text-brand" />
          Free to use
        </li>
      </ul>
    </div>
  );
}
