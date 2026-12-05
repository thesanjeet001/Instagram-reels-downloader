import { NextResponse } from 'next/server';

import { parseInstagramReelUrl } from '@/lib/instagram';
import { buildDownloadOffer } from '@/lib/media-check';
import { fetchReelPreview, resolveShareLink } from '@/lib/oembed';
import { rateLimit } from '@/lib/rate-limit';
import { getClientKey, isSameOriginRequest } from '@/lib/security';
import { isLoggedIn } from '@/lib/session';
import type { ReelPreview } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PREVIEW_LIMIT = 20;
const PREVIEW_WINDOW_MS = 60_000;
const MAX_BODY_BYTES = 4096;
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX_ENTRIES = 300;

interface CacheEntry {
  preview: ReelPreview;
  expiresAt: number;
}

/** Short-lived per-instance cache so repeated previews do not hit Meta again. */
const previewCache = new Map<string, CacheEntry>();

function readCache(shortcode: string): ReelPreview | null {
  const entry = previewCache.get(shortcode);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    previewCache.delete(shortcode);
    return null;
  }
  return entry.preview;
}

function writeCache(shortcode: string, preview: ReelPreview): void {
  if (previewCache.size >= CACHE_MAX_ENTRIES) {
    const oldest = previewCache.keys().next();
    if (!oldest.done) previewCache.delete(oldest.value);
  }
  previewCache.set(shortcode, { preview, expiresAt: Date.now() + CACHE_TTL_MS });
}

function failure(
  code: string,
  message: string,
  status: number,
  extraHeaders: Record<string, string> = {},
): NextResponse {
  return NextResponse.json(
    { ok: false, error: { code, message } },
    { status, headers: { 'Cache-Control': 'no-store', ...extraHeaders } },
  );
}

export async function POST(request: Request): Promise<NextResponse> {
  const hasBearer = !!request.headers.get('authorization');
  if (!isSameOriginRequest(request) && !hasBearer) {
    return failure('FORBIDDEN', 'This request was blocked because it did not come from this site.', 403);
  }

  if (!(await isLoggedIn(request))) {
    return failure(
      'UNAUTHORIZED',
      'Your access session is over. Sign in again to keep previewing Reels.',
      401,
    );
  }

  const limit = rateLimit(`preview:${getClientKey(request)}`, PREVIEW_LIMIT, PREVIEW_WINDOW_MS);
  if (!limit.allowed) {
    return failure(
      'RATE_LIMITED',
      'Too many requests. Please wait a moment and try again.',
      429,
      { 'Retry-After': String(limit.retryAfterSeconds) },
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length === 0 || raw.length > MAX_BODY_BYTES) throw new Error('invalid body');
    body = JSON.parse(raw);
  } catch {
    return failure('INVALID_REQUEST', 'Send a JSON body with a single "url" field.', 400);
  }

  const submitted = typeof body === 'object' && body !== null ? (body as { url?: unknown }).url : undefined;

  if (typeof submitted !== 'string') {
    return failure('INVALID_REQUEST', 'Paste an Instagram Reel link to continue.', 400);
  }

  const parsed = parseInstagramReelUrl(submitted);

  if (!parsed.ok) {
    return failure(parsed.code, parsed.message, 400);
  }

  let shortcode: string;
  let canonicalUrl: string;

  if (parsed.kind === 'reel') {
    shortcode = parsed.shortcode;
    canonicalUrl = parsed.canonicalUrl;
  } else {
    const resolved = await resolveShareLink(parsed.shareUrl);
    if (!resolved.ok) {
      return failure('UNSUPPORTED_PATH', resolved.message, 422);
    }
    shortcode = resolved.shortcode;
    canonicalUrl = resolved.canonicalUrl;
  }

  let preview = readCache(shortcode);

  if (!preview) {
    const result = await fetchReelPreview({ shortcode, canonicalUrl });

    if (!result.ok) {
      return failure(result.code, result.message, 502);
    }

    preview = result.preview;
    writeCache(shortcode, preview);
  }

  const download = await buildDownloadOffer(shortcode, canonicalUrl);

  return NextResponse.json(
    { ok: true, reel: preview, download },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}

export function GET(): NextResponse {
  return failure('METHOD_NOT_ALLOWED', 'Use POST to request a Reel preview.', 405, {
    Allow: 'POST',
  });
}
