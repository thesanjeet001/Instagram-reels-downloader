import { NextResponse } from 'next/server';

import { SESSION_COOKIE_NAME, passwordMatches } from '@/lib/auth-token';
import { rateLimit } from '@/lib/rate-limit';
import { getClientKey, isSameOriginRequest } from '@/lib/security';
import { createSessionToken, isGoogleLoginEnabled, isLoginEnabled, isPasswordLoginEnabled, sessionCookieOptions } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const LOGIN_LIMIT = 10;
const LOGIN_WINDOW_MS = 15 * 60_000;
const MAX_BODY_BYTES = 1024;

function failure(
  code: string,
  message: string,
  status: number,
  extraHeaders: Record<string, string> = {},
): NextResponse {
  return NextResponse.json(
    { ok: false, error: { code, message } },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
        ...extraHeaders,
      },
    },
  );
}

export async function POST(request: Request): Promise<NextResponse> {
  const isMobile = request.headers.get('x-client') === 'mobile';
  if (!isSameOriginRequest(request) && !isMobile) {
    return failure('FORBIDDEN', 'This request was blocked because it did not come from this site.', 403);
  }

  const limit = rateLimit(`login:${getClientKey(request)}`, LOGIN_LIMIT, LOGIN_WINDOW_MS);
  if (!limit.allowed) {
    return failure(
      'RATE_LIMITED',
      'Too many sign-in attempts. Please wait a few minutes and try again.',
      429,
      { 'Retry-After': String(limit.retryAfterSeconds) },
    );
  }

  // No access password configured: only an open site, or Google-only sign-in.
  if (!isPasswordLoginEnabled()) {
    if (isGoogleLoginEnabled()) {
      return failure(
        'PASSWORD_LOGIN_DISABLED',
        'This site signs in with Google. Use the “Continue with Google” button instead.',
        400,
      );
    }

    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const expected = (process.env.SITE_PASSWORD ?? '').trim();
  const token = createSessionToken();

  if (!token) {
    return failure(
      'LOGIN_UNAVAILABLE',
      'Sign-in is not configured on this deployment. Set SITE_PASSWORD (or Google sign-in) and SESSION_SECRET.',
      503,
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length === 0 || raw.length > MAX_BODY_BYTES) throw new Error('invalid body');
    body = JSON.parse(raw);
  } catch {
    return failure('INVALID_REQUEST', 'Send a JSON body with a single "password" field.', 400);
  }

  const submitted =
    typeof body === 'object' && body !== null ? (body as { password?: unknown }).password : undefined;

  if (typeof submitted !== 'string' || submitted.trim().length === 0) {
    return failure('INVALID_REQUEST', 'Enter the site access password to continue.', 400);
  }

  if (!passwordMatches(submitted.trim(), expected)) {
    return failure('INVALID_PASSWORD', 'That access password is not correct.', 401);
  }

  const response = NextResponse.json(
    isMobile ? { ok: true, sessionToken: token } : { ok: true },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );

  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());

  return response;
}

export function GET(): NextResponse {
  return failure('METHOD_NOT_ALLOWED', 'Use POST to sign in.', 405, { Allow: 'POST' });
}
