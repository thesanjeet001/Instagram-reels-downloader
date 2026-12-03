import { NextResponse } from 'next/server';

import { SESSION_COOKIE_NAME } from '@/lib/auth-token';
import { getClientKey, isSameOriginRequest } from '@/lib/security';
import { rateLimit } from '@/lib/rate-limit';
import { sessionCookieOptions } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function signOut(request: Request): NextResponse {
  const response = NextResponse.redirect(new URL('/login', request.url), 303);

  response.cookies.set(SESSION_COOKIE_NAME, '', { ...sessionCookieOptions(), maxAge: 0 });
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');

  return response;
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { ok: false, error: { code: 'FORBIDDEN', message: 'This request did not come from this site.' } },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const limit = rateLimit(`logout:${getClientKey(request)}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: { code: 'RATE_LIMITED', message: 'Please wait a moment and try again.' } },
      {
        status: 429,
        headers: {
          'Cache-Control': 'no-store',
          'Retry-After': String(limit.retryAfterSeconds),
        },
      },
    );
  }

  return signOut(request);
}

export function GET(request: Request): NextResponse {
  return signOut(request);
}
