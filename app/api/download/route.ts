import { NextResponse } from 'next/server';

import { getAuthorizedMediaFor, getMaxDownloadBytes, verifyDownloadToken } from '@/lib/media';
import { isRapidApiConfigured } from '@/lib/rapidapi';
import { rateLimit } from '@/lib/rate-limit';
import { assertSafeHttpsUrl, getClientKey, isSameOriginRequest } from '@/lib/security';
import { isLoggedIn } from '@/lib/session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DOWNLOAD_LIMIT = 10;
const DOWNLOAD_WINDOW_MS = 60_000;
const UPSTREAM_TIMEOUT_MS = 20_000;

function failure(code: string, message: string, status: number): NextResponse {
  return NextResponse.json(
    { ok: false, error: { code, message } },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
      },
    },
  );
}

function contentType(response: Response): string {
  return (response.headers.get('content-type') ?? '').split(';')[0]?.trim().toLowerCase() ?? '';
}

export async function GET(request: Request): Promise<Response> {
  const hasBearer = !!request.headers.get('authorization');
  if (!isSameOriginRequest(request) && !hasBearer) {
    return failure('FORBIDDEN', 'This request was blocked because it did not come from this site.', 403);
  }

  if (!(await isLoggedIn(request))) {
    return failure(
      'UNAUTHORIZED',
      'Your access session is over. Sign in again to download files from this site.',
      401,
    );
  }

  const limit = rateLimit(`download:${getClientKey(request)}`, DOWNLOAD_LIMIT, DOWNLOAD_WINDOW_MS);
  if (!limit.allowed) {
    return failure('RATE_LIMITED', 'Too many downloads in a short time. Please wait a minute.', 429);
  }

  const secret = process.env.DOWNLOAD_TOKEN_SECRET;
  if (!secret) {
    return failure(
      'DOWNLOADS_DISABLED',
      'Downloads are not enabled on this deployment. Previewing public Reels is still available.',
      503,
    );
  }

  const token = new URL(request.url).searchParams.get('token') ?? '';
  const payload = verifyDownloadToken(token, secret);

  if (!payload) {
    return failure(
      'INVALID_TOKEN',
      'This download link is invalid or has expired. Request a fresh preview to get a new link.',
      400,
    );
  }

  let mediaUrl: string | null = null;
  if (payload.source === 'rapidapi') {
    if (!isRapidApiConfigured()) {
      return failure(
        'DOWNLOADS_DISABLED',
        'RapidAPI downloads are not enabled on this deployment.',
        503,
      );
    }
    mediaUrl = payload.url;
  } else {
    // Re-check the registry: the token alone is never enough.
    const registered = getAuthorizedMediaFor(payload.shortcode);
    if (!registered || registered !== payload.url) {
      return failure(
        'NOT_AUTHORIZED',
        'This media file is not cleared for download. Only media the site is authorized to serve can be provided.',
        403,
      );
    }
    mediaUrl = registered;
  }

  const safeUrl = await assertSafeHttpsUrl(mediaUrl);
  if (!safeUrl.ok) {
    return failure('NOT_AUTHORIZED', 'The media source did not pass this server\'s safety checks.', 403);
  }

  const maxBytes = getMaxDownloadBytes();

  let upstream: Response;
  try {
    upstream = await fetch(safeUrl.url, {
      method: 'GET',
      redirect: 'error',
      cache: 'no-store',
      headers: {
        accept: 'video/mp4',
        'user-agent': 'ReelDownloader/1.0 (+authorized media download)',
      },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return failure('UPSTREAM_ERROR', 'The media file could not be reached. Please try again.', 502);
  }

  if (upstream.status !== 200 && upstream.status !== 206) {
    void upstream.body?.cancel();
    return failure('FILE_UNAVAILABLE', 'The media file is currently unavailable.', 502);
  }

  const type = contentType(upstream);
  const allowedTypes =
    payload.source === 'rapidapi' ? ['video/mp4', 'application/octet-stream'] : ['video/mp4'];
  if (!allowedTypes.includes(type)) {
    void upstream.body?.cancel();
    return failure('UNSUPPORTED_MEDIA', 'The media source did not return an MP4 video.', 415);
  }

  const declaredLength = Number(upstream.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    void upstream.body?.cancel();
    return failure('FILE_TOO_LARGE', 'That file is larger than this server is allowed to send.', 413);
  }

  if (!upstream.body) {
    return failure('FILE_UNAVAILABLE', 'The media file returned no data.', 502);
  }

  // Enforce the size ceiling even when the origin omits Content-Length.
  let transferred = 0;
  const limitedBody = upstream.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        transferred += chunk.byteLength;
        if (transferred > maxBytes) {
          controller.error(new Error('download-size-limit-exceeded'));
          return;
        }
        controller.enqueue(chunk);
      },
    }),
  );

  const headers = new Headers({
    'Content-Type': 'video/mp4',
    'Content-Disposition': `attachment; filename="instagram-reel-${payload.shortcode}.mp4"`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
    'Accept-Ranges': 'none',
    'Cross-Origin-Resource-Policy': 'same-origin',
  });

  if (Number.isFinite(declaredLength) && declaredLength > 0) {
    headers.set('Content-Length', String(declaredLength));
  }

  return new Response(limitedBody, { status: 200, headers });
}

export function POST(): NextResponse {
  return failure('METHOD_NOT_ALLOWED', 'Use GET to download an authorized file.', 405);
}
