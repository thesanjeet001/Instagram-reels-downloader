/**
 * Instagram Reel URL parsing and normalisation.
 *
 * Pure functions only: this module is imported by both the browser (instant
 * client-side validation) and the server (authoritative validation).
 */

export type ReelParseErrorCode =
  | 'EMPTY'
  | 'INVALID_URL'
  | 'UNSUPPORTED_HOST'
  | 'UNSUPPORTED_PATH'
  | 'TOO_LONG';

export type ReelParseResult =
  | { ok: true; kind: 'reel'; shortcode: string; canonicalUrl: string }
  | { ok: true; kind: 'share'; shareToken: string; shareUrl: string }
  | { ok: false; code: ReelParseErrorCode; message: string };

/** Hostnames under instagram.com that we accept. Anything else is rejected. */
const INSTAGRAM_HOSTS = new Set(['instagram.com', 'www.instagram.com', 'm.instagram.com']);

const REEL_PATHS = new Set(['reel', 'reels']);
const SHORTCODE_PATTERN = /^[A-Za-z0-9_-]{5,64}$/;
const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{4,128}$/;
const MAX_INPUT_LENGTH = 2048;

export const EXAMPLE_REEL_URL = 'https://www.instagram.com/reel/CxYz123AbCd/';

export function isValidShortcode(value: string): boolean {
  return SHORTCODE_PATTERN.test(value);
}

export function buildCanonicalReelUrl(shortcode: string): string {
  return `https://www.instagram.com/reel/${shortcode}/`;
}

function fail(code: ReelParseErrorCode, message: string): ReelParseResult {
  return { ok: false, code, message };
}

/**
 * Adds a scheme only when the user pasted a bare host (e.g. instagram.com/reel/x),
 * which is what mobile share sheets sometimes produce.
 */
export function withScheme(input: string): string {
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(input) ? input : `https://${input}`;
}

function safeDecode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

/**
 * Validates and normalises an Instagram Reel link.
 *
 * Accepted:
 *   https://instagram.com/reel/<code>
 *   https://www.instagram.com/reel/<code>/?igsh=...
 *   https://m.instagram.com/reels/<code>/
 *   https://www.instagram.com/share/reel/<token>   (resolved server-side)
 *
 * Rejected: every other domain, credentials in the URL, non-https schemes,
 * posts (/p/...), stories, profiles and malformed links.
 */
export function parseInstagramReelUrl(rawInput: string): ReelParseResult {
  if (typeof rawInput !== 'string') {
    return fail('EMPTY', 'Paste an Instagram Reel link to continue.');
  }

  const raw = rawInput.trim();

  if (raw.length === 0) {
    return fail('EMPTY', 'Paste an Instagram Reel link to continue.');
  }

  if (raw.length > MAX_INPUT_LENGTH) {
    return fail('TOO_LONG', 'That link is too long to be an Instagram Reel URL.');
  }

  // Reject invisible control characters outright.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(raw)) {
    return fail('INVALID_URL', 'That link contains characters we cannot process.');
  }

  let url: URL;
  try {
    url = new URL(withScheme(raw));
  } catch {
    return fail(
      'INVALID_URL',
      `That does not look like a valid link. Paste a full Instagram Reel URL, for example ${EXAMPLE_REEL_URL}`,
    );
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return fail('INVALID_URL', 'Only http(s) links are supported. Paste the Reel link copied from Instagram.');
  }

  if (url.username || url.password) {
    return fail('INVALID_URL', 'Links that contain a username or password are not accepted.');
  }

  if (url.port) {
    return fail('INVALID_URL', 'Links with a custom port are not accepted.');
  }

  const host = url.hostname.toLowerCase().replace(/\.$/, '');

  if (!INSTAGRAM_HOSTS.has(host)) {
    return fail(
      'UNSUPPORTED_HOST',
      'Only Instagram links are supported. Reel Downloader does not accept links from other websites.',
    );
  }

  const segments = url.pathname
    .split('/')
    .filter((part) => part.length > 0)
    .map(safeDecode);

  if (segments.some((segment) => segment === null)) {
    return fail('INVALID_URL', 'That link is not correctly encoded. Copy it again from Instagram.');
  }

  const parts = segments as string[];
  const first = parts[0]?.toLowerCase() ?? '';

  if (first === 'share') {
    const kind = (parts[1] ?? '').toLowerCase();
    const tokenCandidate = kind === 'reel' || kind === 'reels' || kind === 'p' ? parts[2] : parts[1];

    if (!tokenCandidate || !SHARE_TOKEN_PATTERN.test(tokenCandidate)) {
      return unsupportedPath();
    }
    if (kind === 'p') {
      return unsupportedPath();
    }

    return {
      ok: true,
      kind: 'share',
      shareToken: tokenCandidate,
      shareUrl: `https://www.instagram.com/share/reel/${tokenCandidate}/`,
    };
  }

  if (!REEL_PATHS.has(first)) {
    return unsupportedPath();
  }

  const shortcode = parts[1];

  if (!shortcode || !SHORTCODE_PATTERN.test(shortcode)) {
    return unsupportedPath();
  }

  return {
    ok: true,
    kind: 'reel',
    shortcode,
    canonicalUrl: buildCanonicalReelUrl(shortcode),
  };
}

function unsupportedPath(): ReelParseResult {
  return fail(
    'UNSUPPORTED_PATH',
    'This Instagram link is not a Reel. Open the Reel in Instagram, tap the three dots, choose "Copy link", then paste it here.',
  );
}
