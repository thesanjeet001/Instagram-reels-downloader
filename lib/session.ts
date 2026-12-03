/**
 * Server-side session plumbing (cookies + environment).
 *
 * Login is optional: when neither SITE_PASSWORD nor a Firebase project is
 * configured the site stays open and `isLoggedIn()` returns true, so a demo or
 * public deployment is never locked out by a missing setting.
 */

import { cookies } from 'next/headers';

import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSession,
  verifySession,
} from './auth-token';
import { isGoogleAuthConfigured } from './firebase-config';

export function isPasswordLoginEnabled(): boolean {
  return (process.env.SITE_PASSWORD ?? '').trim().length > 0;
}

export function isGoogleLoginEnabled(): boolean {
  return isGoogleAuthConfigured();
}

/** True when the site asks for any kind of sign-in (password, Google, or both). */
export function isLoginEnabled(): boolean {
  return isPasswordLoginEnabled() || isGoogleLoginEnabled();
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET ?? process.env.DOWNLOAD_TOKEN_SECRET ?? '';
}

export interface SessionCookieOptions {
  httpOnly: true;
  sameSite: 'lax';
  path: string;
  secure: boolean;
  maxAge: number;
}

export function sessionCookieOptions(): SessionCookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

/** Issues a token for a fresh session, or null when no signing secret exists. */
export function createSessionToken(now: number = Date.now()): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  return signSession(Math.floor(now / 1000) + SESSION_MAX_AGE_SECONDS, secret);
}

/**
 * True when the visitor may use the downloader: either the site does not
 * require a login, or this browser holds a valid session cookie.
 */
export async function isLoggedIn(): Promise<boolean> {
  if (!isLoginEnabled()) return true;

  const secret = getSessionSecret();
  if (!secret) return false;

  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return false;

  return verifySession(token, secret) !== null;
}
