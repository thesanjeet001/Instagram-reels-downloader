/**
 * oEmbed response sanitisation.
 *
 * Meta removed `thumbnail_url`, `author_name` and `title` from the Instagram
 * oEmbed response in November 2025, so the only usable payload is the `html`
 * field: a blockquote pointing at the post, plus a script tag we deliberately
 * ignore.
 *
 * We never send that HTML to the browser. We verify it looks like a genuine
 * Instagram embed blockquote, extract the permalink (the only attribute we
 * keep), confirm the permalink belongs to the requested Reel, and derive the
 * official embed URL. The client renders that URL in an isolated iframe, so
 * even a malicious oEmbed response cannot inject markup or script.
 *
 * This module has no internal imports and no dependencies so it can be unit
 * tested directly with `node --test`.
 */

export interface SanitizedPreview {
  shortcode: string;
  canonicalUrl: string;
  embedUrl: string;
  providerName: string;
  embedType: 'rich' | 'video';
  width: number | null;
}

const MAX_HTML_LENGTH = 20_000;
const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com']);

/** Pulls `data-instgrm-permalink` out of the blockquote, nothing else. */
export function extractPermalink(html: string): string | null {
  const match =
    html.match(/data-instgrm-permalink\s*=\s*"([^"]{1,2048})"/i) ??
    html.match(/data-instgrm-permalink\s*=\s*'([^']{1,2048})'/i);

  if (!match?.[1]) return null;

  const decoded = match[1].replace(/&amp;/g, '&').replace(/&#0*38;/g, '&');

  try {
    const url = new URL(decoded);
    if (url.protocol !== 'https:') return null;
    if (!INSTAGRAM_HOSTS.has(url.hostname.toLowerCase())) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function permalinkMatchesReel(permalink: string, shortcode: string): boolean {
  try {
    const path = new URL(permalink).pathname;
    return path.startsWith(`/reel/${shortcode}`) || path.startsWith(`/reels/${shortcode}`);
  } catch {
    return false;
  }
}

/**
 * Returns a safe preview object, or null when the payload cannot be trusted.
 */
export function sanitizeOembedPayload(
  payload: unknown,
  requested: { shortcode: string; canonicalUrl: string },
): SanitizedPreview | null {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;

  const data = payload as Record<string, unknown>;
  const html = data.html;

  if (typeof html !== 'string' || html.length === 0 || html.length > MAX_HTML_LENGTH) return null;
  if (!/<blockquote[\s>]/i.test(html)) return null;
  if (!/class\s*=\s*["'][^"']*instagram-media/i.test(html)) return null;

  const embedType = data.type === 'video' ? 'video' : data.type === 'rich' ? 'rich' : null;
  if (!embedType) return null;

  // The embed must carry a permalink that belongs to this Reel. A missing,
  // foreign or insecure permalink means the response cannot be trusted.
  const permalink = extractPermalink(html);
  if (!permalink || !permalinkMatchesReel(permalink, requested.shortcode)) return null;

  const rawProvider = data.provider_name;
  const providerName =
    typeof rawProvider === 'string'
      ? rawProvider.replace(/[^\w .-]/g, '').trim().slice(0, 40) || 'Instagram'
      : 'Instagram';

  const rawWidth = Number(data.width);
  const width = Number.isFinite(rawWidth)
    ? Math.min(658, Math.max(320, Math.round(rawWidth)))
    : null;

  return {
    shortcode: requested.shortcode,
    canonicalUrl: requested.canonicalUrl,
    embedUrl: `https://www.instagram.com/reel/${requested.shortcode}/embed/`,
    providerName,
    embedType,
    width,
  };
}
