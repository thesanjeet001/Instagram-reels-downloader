import { NextResponse } from 'next/server';

import { SESSION_COOKIE_NAME } from '@/lib/auth-token';
import { getAllowedGoogleEmails, getFirebaseProjectId, isGoogleAuthConfigured } from '@/lib/firebase-config';
import { verifyFirebaseIdToken } from '@/lib/firebase-token';
import { getGoogleCertificates } from '@/lib/google-certs';
import { rateLimit } from '@/lib/rate-limit';
import { getClientKey, isSameOriginRequest } from '@/lib/security';
import { createSessionToken, getSessionSecret, sessionCookieOptions } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GOOGLE_LOGIN_LIMIT = 10;
const GOOGLE_LOGIN_WINDOW_MS = 15 * 60_000;
const MAX_BODY_BYTES = 16 * 1024;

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

  const limit = rateLimit(
    `google-login:${getClientKey(request)}`,
    GOOGLE_LOGIN_LIMIT,
    GOOGLE_LOGIN_WINDOW_MS,
  );
  if (!limit.allowed) {
    return failure(
      'RATE_LIMITED',
      'Too many sign-in attempts. Please wait a few minutes and try again.',
      429,
      { 'Retry-After': String(limit.retryAfterSeconds) },
    );
  }

  if (!isGoogleAuthConfigured()) {
    return failure('GOOGLE_LOGIN_DISABLED', 'Google sign-in is not configured on this deployment.', 400);
  }

  const projectId = getFirebaseProjectId();
  if (!projectId || !getSessionSecret()) {
    return failure(
      'LOGIN_UNAVAILABLE',
      'Sign-in is not fully configured on this deployment. Setting a session secret is required.',
      503,
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length === 0 || raw.length > MAX_BODY_BYTES) throw new Error('invalid body');
    body = JSON.parse(raw);
  } catch {
    return failure('INVALID_REQUEST', 'Send a JSON body with a single "idToken" field.', 400);
  }

  const idToken =
    typeof body === 'object' && body !== null ? (body as { idToken?: unknown }).idToken : undefined;

  if (typeof idToken !== 'string' || idToken.length === 0) {
    return failure('INVALID_REQUEST', 'A Firebase ID token is required to sign in.', 400);
  }

  const certs = await getGoogleCertificates();
  if (!certs) {
    return failure(
      'UPSTREAM_ERROR',
      'Google sign-in could not be verified right now. Please try again in a moment.',
      502,
    );
  }

  const payload = verifyFirebaseIdToken(idToken, {
    projectId,
    certs,
    allowedEmails: getAllowedGoogleEmails(),
  });

  if (!payload) {
    return failure(
      'INVALID_CREDENTIAL',
      'That Google sign-in could not be verified. Please sign in again.',
      401,
    );
  }

  const session = createSessionToken();
  if (!session) {
    return failure('LOGIN_UNAVAILABLE', 'Sign-in is not configured on this deployment.', 503);
  }

  const response = NextResponse.json(
    isMobile
      ? { ok: true, email: payload.email, sessionToken: session }
      : { ok: true, email: payload.email },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );

  response.cookies.set(SESSION_COOKIE_NAME, session, sessionCookieOptions());

  return response;
}

export function GET(): NextResponse {
  return failure('METHOD_NOT_ALLOWED', 'Use POST to complete a Google sign-in.', 405, {
    Allow: 'POST',
  });
}
