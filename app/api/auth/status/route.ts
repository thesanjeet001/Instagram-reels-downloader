import { NextResponse } from 'next/server';

import { isLoggedIn, isLoginEnabled } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<NextResponse> {
  return NextResponse.json(
    {
      signedIn: await isLoggedIn(request),
      loginRequired: isLoginEnabled(),
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
      },
    },
  );
}
