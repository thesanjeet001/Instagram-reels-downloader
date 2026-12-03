/**
 * One-time access login: password comparison and session cookies.
 *
 * Design: the operator sets one shared access password. A correct password
 * issues a long-lived, HMAC-signed session cookie, so a visitor signs in once
 * and is remembered on that browser afterwards. No accounts, no email, no
 * password database — only a constant-time comparison and a signed expiry.
 *
 * Keeping this module free of `next/headers` and environment reads makes it
 * directly unit-testable.
 */

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE_NAME = 'rd_session';

/** Browsers cap cookie lifetime at 400 days, so that is the maximum we can ask for. */
export const SESSION_MAX_AGE_SECONDS = 400 * 24 * 60 * 60;

const MAX_PASSWORD_LENGTH = 200;
const MAX_TOKEN_LENGTH = 512;

function digest(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

/**
 * Constant-time password check. Both values are hashed first so the comparison
 * never depends on the submitted password's length.
 */
export function passwordMatches(submitted: string, expected: string): boolean {
  if (typeof submitted !== 'string' || typeof expected !== 'string') return false;
  if (submitted.length === 0 || expected.length === 0) return false;
  if (submitted.length > MAX_PASSWORD_LENGTH || expected.length > MAX_PASSWORD_LENGTH) return false;

  return timingSafeEqual(digest(submitted), digest(expected));
}

function sign(body: string, secret: string): string {
  return createHmac('sha256', secret).update(body).digest('base64url');
}

/** Builds a session token for an absolute expiry (seconds since the epoch). */
export function signSession(expiresAtSeconds: number, secret: string): string {
  if (!secret) throw new Error('A session secret is required');
  if (!Number.isFinite(expiresAtSeconds) || expiresAtSeconds <= 0) {
    throw new Error('A valid expiry is required');
  }

  const body = Buffer.from(
    JSON.stringify({ e: Math.floor(expiresAtSeconds) }),
    'utf8',
  ).toString('base64url');

  return `${body}.${sign(body, secret)}`;
}

/**
 * Verifies a session token and returns its expiry, or null when the token is
 * malformed, tampered with, or already expired.
 */
export function verifySession(
  token: string,
  secret: string,
  now: number = Date.now(),
): number | null {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return null;
  }
  if (!secret) return null;

  const separator = token.indexOf('.');
  if (separator <= 0) return null;

  const body = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!body || !signature) return null;

  const expectedBuffer = Buffer.from(sign(body, secret), 'utf8');
  const providedBuffer = Buffer.from(signature, 'utf8');

  if (providedBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(providedBuffer, expectedBuffer)) return null;

  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!decoded || typeof decoded !== 'object') return null;

  const { e } = decoded as { e?: unknown };

  if (typeof e !== 'number' || !Number.isFinite(e)) return null;
  if (e * 1000 <= now) return null;

  return e;
}

/** Only same-site relative paths are accepted as a post-login destination. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || typeof value !== 'string') return '/';
  if (!value.startsWith('/')) return '/';
  if (value.startsWith('//') || value.startsWith('/\\')) return '/';
  if (value.length > 512) return '/';
  return value;
}
