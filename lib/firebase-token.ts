/**
 * Firebase ID token verification.
 *
 * Tokens are signed by Google with RS256. Verification only needs Google's
 * public certificate for the `kid` in the token header, so no service account
 * or admin SDK is required. The caller supplies the certificates, which keeps
 * this module pure and unit-testable.
 */

import { createPublicKey, createVerify } from 'node:crypto';

const MAX_TOKEN_LENGTH = 8192;
const MAX_CLOCK_SKEW_MS = 60_000;
const DEFAULT_ISSUER_PREFIX = 'https://securetoken.google.com/';

export interface FirebaseTokenPayload {
  /** Firebase user id. */
  sub: string;
  email: string | null;
  emailVerified: boolean;
  /** Expiry, in seconds since the epoch. */
  exp: number;
}

export interface VerifyFirebaseTokenOptions {
  projectId: string;
  /** Public certificates keyed by token `kid`. */
  certs: Record<string, string>;
  /** Optional allow-list; when set, the token's verified email must match. */
  allowedEmails?: readonly string[];
  now?: number;
}

function decodeBase64Url(value: string): Buffer | null {
  try {
    return Buffer.from(value, 'base64url');
  } catch {
    return null;
  }
}

function decodeJsonSegment(segment: string): Record<string, unknown> | null {
  const buffer = decodeBase64Url(segment);
  if (!buffer || buffer.length === 0) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(buffer.toString('utf8'));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  return parsed as Record<string, unknown>;
}

/**
 * Verifies a Firebase ID token and returns the fields this site relies on, or
 * null when the token is malformed, forged, expired or from another project.
 */
export function verifyFirebaseIdToken(
  token: string,
  options: VerifyFirebaseTokenOptions,
): FirebaseTokenPayload | null {
  if (typeof token !== 'string' || token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    return null;
  }
  if (!options.projectId) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSignature) return null;

  const header = decodeJsonSegment(encodedHeader);
  if (!header) return null;

  // Only RS256 is accepted: `none` and symmetric algorithms must never pass.
  if (header.alg !== 'RS256') return null;

  const kid = typeof header.kid === 'string' ? header.kid : '';
  if (!kid) return null;

  const certificate = options.certs[kid];
  if (!certificate) return null;

  const signature = decodeBase64Url(encodedSignature);
  if (!signature || signature.length === 0) return null;

  let verified = false;
  try {
    verified = createVerify('RSA-SHA256')
      .update(`${encodedHeader}.${encodedPayload}`)
      .verify(createPublicKey(certificate), signature);
  } catch {
    return null;
  }

  if (!verified) return null;

  const payload = decodeJsonSegment(encodedPayload);
  if (!payload) return null;

  const now = options.now ?? Date.now();

  const issuer = `${DEFAULT_ISSUER_PREFIX}${options.projectId}`;
  if (payload.iss !== issuer) return null;
  if (payload.aud !== options.projectId) return null;

  const sub = typeof payload.sub === 'string' ? payload.sub : '';
  if (sub.length === 0 || sub.length > 128) return null;

  const exp = payload.exp;
  if (typeof exp !== 'number' || !Number.isFinite(exp)) return null;
  if (exp * 1000 <= now) return null;

  const iat = payload.iat;
  if (typeof iat !== 'number' || !Number.isFinite(iat)) return null;
  if (iat * 1000 > now + MAX_CLOCK_SKEW_MS) return null;

  const email =
    typeof payload.email === 'string' && payload.email.length > 0
      ? payload.email.toLowerCase()
      : null;
  const emailVerified = payload.email_verified === true;

  if (options.allowedEmails && options.allowedEmails.length > 0) {
    if (!email || !emailVerified) return null;
    if (!options.allowedEmails.includes(email)) return null;
  }

  return { sub, email, emailVerified, exp };
}
