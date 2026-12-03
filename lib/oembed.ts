/**
 * Meta Instagram oEmbed integration.
 *
 * As of June 2026 the Instagram oEmbed endpoint is callable without an access
 * token (an optional token can raise rate limits). We never scrape
 * instagram.com HTML: the only Instagram request made here is the documented
 * oEmbed API call.
 */

import { parseInstagramReelUrl } from './instagram';
import { sanitizeOembedPayload } from './oembed-sanitize';
import type { ReelPreview } from './types';

const GRAPH_VERSION = 'v25.0';
const REQUEST_TIMEOUT_MS = 6000;
const USER_AGENT = 'ReelDownloader/1.0 (+oEmbed preview)';

export type OembedResult =
  | { ok: true; preview: ReelPreview }
  | { ok: false; code: 'PREVIEW_UNAVAILABLE'; message: string };

const UNAVAILABLE_MESSAGE =
  'Instagram did not return an embeddable preview for this link. The Reel may be private, deleted, age or region restricted, or temporarily unavailable.';

interface ReelReference {
  shortcode: string;
  canonicalUrl: string;
}

function endpoints(canonicalUrl: string): string[] {
  const encodedUrl = encodeURIComponent(canonicalUrl);
  const base = `https://graph.facebook.com/${GRAPH_VERSION}/instagram_oembed?url=${encodedUrl}&omit_script=1`;
  const token = process.env.INSTAGRAM_OEMBED_TOKEN?.trim();

  // Try the configured token first (higher limits), then the public endpoint.
  return token ? [`${base}&access_token=${encodeURIComponent(token)}`, base] : [base];
}

async function requestOembed(endpoint: string, reel: ReelReference): Promise<ReelPreview | null> {
  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { accept: 'application/json', 'user-agent': USER_AGENT },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) return null;

    const data: unknown = await response.json();
    return sanitizeOembedPayload(data, reel);
  } catch {
    return null;
  }
}

/**
 * Fetches a sanitized official embed for a Reel.
 */
export async function fetchReelPreview(reel: ReelReference): Promise<OembedResult> {
  for (const endpoint of endpoints(reel.canonicalUrl)) {
    const preview = await requestOembed(endpoint, reel);
    if (preview) return { ok: true, preview };
  }

  return { ok: false, code: 'PREVIEW_UNAVAILABLE', message: UNAVAILABLE_MESSAGE };
}

/**
 * Resolves a `instagram.com/share/reel/<token>` link to a canonical Reel URL by
 * reading at most three redirect headers from instagram.com. Only redirects that
 * stay on instagram.com and land on a real `/reel/<code>/` path are accepted;
 * page content is never parsed.
 */
export async function resolveShareLink(
  shareUrl: string,
): Promise<{ ok: true; shortcode: string; canonicalUrl: string } | { ok: false; message: string }> {
  let current = shareUrl;

  for (let hop = 0; hop < 3; hop += 1) {
    let location: string | null = null;

    try {
      const response = await fetch(current, {
        method: 'HEAD',
        redirect: 'manual',
        cache: 'no-store',
        headers: { 'user-agent': USER_AGENT, accept: 'text/html' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      location = response.headers.get('location');
    } catch {
      return { ok: false, message: shareErrorMessage() };
    }

    if (!location) return { ok: false, message: shareErrorMessage() };

    let next: URL;
    try {
      next = new URL(location, current);
    } catch {
      return { ok: false, message: shareErrorMessage() };
    }

    if (next.protocol !== 'https:') return { ok: false, message: shareErrorMessage() };
    if (next.hostname.toLowerCase().replace(/\.$/, '') !== 'www.instagram.com') {
      return { ok: false, message: shareErrorMessage() };
    }

    const parsed = parseInstagramReelUrl(next.toString());

    if (parsed.ok && parsed.kind === 'reel') {
      return { ok: true, shortcode: parsed.shortcode, canonicalUrl: parsed.canonicalUrl };
    }
    if (parsed.ok && parsed.kind === 'share') {
      current = parsed.shareUrl;
      continue;
    }

    return { ok: false, message: shareErrorMessage() };
  }

  return { ok: false, message: shareErrorMessage() };
}

function shareErrorMessage(): string {
  return 'We could not resolve that Instagram share link. Open the Reel in Instagram, tap the three dots, choose "Copy link", and paste the resulting link.';
}
