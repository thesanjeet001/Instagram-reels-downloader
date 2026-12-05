/**
 * Authorized media registry and download tokens.
 *
 * Design: the browser never sends a media URL. The preview route resolves the
 * site owner's own media registry (shortcode -> HTTPS file URL on an explicitly
 * allow-listed host), verifies the file is reachable and is an MP4, then hands
 * out a short-lived HMAC-signed token. The download route re-checks the registry
 * and the token before streaming anything.
 *
 * Keeping this module free of internal imports makes it directly unit-testable.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

export const DOWNLOAD_TOKEN_TTL_SECONDS = 600;
export const DEFAULT_MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024;

const SHORTCODE_PATTERN = /^[A-Za-z0-9_-]{5,64}$/;
const HOST_PATTERN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

export interface DownloadTokenPayload {
  /** Instagram shortcode the file belongs to. */
  shortcode: string;
  /** Exact authorized media URL. */
  url: string;
  /** Expiry, in seconds since the epoch. */
  exp: number;
  /** Origin of the media URL ('registry' by default, or 'rapidapi'). */
  source?: 'registry' | 'rapidapi';
}

/* -------------------------------------------------------------------------- */
/* Configuration parsing                                                      */
/* -------------------------------------------------------------------------- */

export function parseAllowedMediaHosts(raw: string | undefined): string[] {
  if (!raw) return [];

  const hosts = raw
    .split(',')
    .map((host) => host.trim().toLowerCase().replace(/\.$/, ''))
    .filter((host) => host.length > 0 && HOST_PATTERN.test(host));

  return Array.from(new Set(hosts));
}

/**
 * Accepts either `{"code":{"url":"https://..."}}` or `{"code":"https://..."}`.
 * Invalid entries are ignored rather than throwing, so a typo cannot take the
 * whole preview endpoint down.
 */
export function parseAuthorizedMediaMap(raw: string | undefined): Map<string, string> {
  const map = new Map<string, string>();
  if (!raw) return map;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return map;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return map;

  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (!SHORTCODE_PATTERN.test(key)) continue;

    const url =
      typeof value === 'string'
        ? value
        : value && typeof value === 'object' && typeof (value as { url?: unknown }).url === 'string'
          ? (value as { url: string }).url
          : null;

    if (url) map.set(key, url);
  }

  return map;
}

let cachedRaw: string | undefined;
let cachedMap: Map<string, string> = new Map();

export function getAuthorizedMediaMap(): Map<string, string> {
  const raw = process.env.AUTHORIZED_MEDIA_MAP ?? '';
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedMap = parseAuthorizedMediaMap(raw);
  }
  return cachedMap;
}

/**
 * A media URL is only usable when it is HTTPS, has no credentials or custom
 * port, is not an IP literal, and its host is explicitly allow-listed.
 */
export function isAuthorizedMediaUrl(rawUrl: string, allowedHosts: readonly string[]): boolean {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.length > 2048) return false;

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return false;
  }

  if (url.protocol !== 'https:') return false;
  if (url.username || url.password) return false;
  if (url.port && url.port !== '443') return false;

  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!HOST_PATTERN.test(host)) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) return false;

  return allowedHosts.includes(host);
}

/** Returns the authorized URL for a shortcode, or null when none is usable. */
export function getAuthorizedMediaFor(shortcode: string): string | null {
  if (!SHORTCODE_PATTERN.test(shortcode)) return null;

  const url = getAuthorizedMediaMap().get(shortcode);
  if (!url) return null;

  const allowedHosts = parseAllowedMediaHosts(process.env.AUTHORIZED_MEDIA_HOSTS);
  if (allowedHosts.length === 0) return null;

  return isAuthorizedMediaUrl(url, allowedHosts) ? url : null;
}

export function getMaxDownloadBytes(): number {
  const raw = Number(process.env.MAX_DOWNLOAD_BYTES);
  if (!Number.isFinite(raw) || raw <= 0) return DEFAULT_MAX_DOWNLOAD_BYTES;
  return Math.min(Math.floor(raw), 500 * 1024 * 1024);
}

/* -------------------------------------------------------------------------- */
/* Signed download tokens                                                     */
/* -------------------------------------------------------------------------- */

function sign(body: string, secret: string): string {
  return createHmac('sha256', secret).update(body).digest('base64url');
}

export function signDownloadToken(
  payload: DownloadTokenPayload,
  secret: string,
  now: number = Date.now(),
): string {
  if (!secret) throw new Error('A signing secret is required');

  const expiresAt = payload.exp > 0 ? payload.exp : Math.floor(now / 1000) + DOWNLOAD_TOKEN_TTL_SECONDS;

  const bodyObject: Record<string, unknown> = {
    s: payload.shortcode,
    u: payload.url,
    e: expiresAt,
  };
  if (payload.source === 'rapidapi') {
    bodyObject.src = 'rapidapi';
  }

  const body = Buffer.from(JSON.stringify(bodyObject), 'utf8').toString('base64url');

  return `${body}.${sign(body, secret)}`;
}

export function verifyDownloadToken(
  token: string,
  secret: string,
  now: number = Date.now(),
): DownloadTokenPayload | null {
  if (typeof token !== 'string' || token.length === 0 || token.length > 4096) return null;
  if (!secret) return null;

  const separator = token.indexOf('.');
  if (separator <= 0) return null;

  const body = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!body || !signature) return null;

  const expected = sign(body, secret);
  const providedBuffer = Buffer.from(signature, 'utf8');
  const expectedBuffer = Buffer.from(expected, 'utf8');

  if (providedBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(providedBuffer, expectedBuffer)) return null;

  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!decoded || typeof decoded !== 'object') return null;

  const { s, u, e, src } = decoded as { s?: unknown; u?: unknown; e?: unknown; src?: unknown };

  if (typeof s !== 'string' || !SHORTCODE_PATTERN.test(s)) return null;
  if (typeof u !== 'string' || u.length === 0 || u.length > 2048) return null;
  if (typeof e !== 'number' || !Number.isFinite(e)) return null;
  if (e * 1000 <= now) return null;

  const source = src === 'rapidapi' ? 'rapidapi' : 'registry';
  return { shortcode: s, url: u, exp: e, source };
}
