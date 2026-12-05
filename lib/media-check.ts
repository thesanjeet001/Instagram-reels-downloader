/**
 * Turns the authorized media registry into a download offer.
 *
 * A download is offered only when:
 *   - a signing secret is configured,
 *   - the shortcode has a registered media URL on an allow-listed host,
 *   - that URL passes the SSRF guard,
 *   - the file actually answers with an MP4 content type inside the size limit.
 */

import { assertSafeHttpsUrl } from './security';
import {
  DOWNLOAD_TOKEN_TTL_SECONDS,
  getAuthorizedMediaFor,
  getMaxDownloadBytes,
  parseAllowedMediaHosts,
  signDownloadToken,
} from './media';
import { isRapidApiConfigured, resolveReelVideoViaRapidApi } from './rapidapi';
import type { DownloadOffer } from './types';

interface ProbeResult {
  ok: boolean;
  sizeBytes: number | null;
}

function parseContentRangeTotal(header: string | null): number | null {
  if (!header) return null;
  const match = header.match(/\/(\d+)\s*$/);
  if (!match?.[1]) return null;
  const total = Number(match[1]);
  return Number.isFinite(total) && total > 0 ? total : null;
}

/**
 * Reads only the response headers of a single-byte range request, so a huge
 * file is never downloaded just to check it.
 */
async function probeAuthorizedMp4(url: URL): Promise<ProbeResult> {
  const maxBytes = getMaxDownloadBytes();

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'error',
      cache: 'no-store',
      headers: {
        range: 'bytes=0-0',
        accept: 'video/mp4',
        'user-agent': 'ReelDownloader/1.0 (+authorized media check)',
      },
      signal: AbortSignal.timeout(5000),
    });

    void response.body?.cancel();

    if (response.status !== 200 && response.status !== 206) return { ok: false, sizeBytes: null };

    const contentType = (response.headers.get('content-type') ?? '')
      .split(';')[0]
      ?.trim()
      .toLowerCase();

    if (contentType !== 'video/mp4') return { ok: false, sizeBytes: null };

    const declaredLength = Number(response.headers.get('content-length'));
    const total =
      parseContentRangeTotal(response.headers.get('content-range')) ??
      (Number.isFinite(declaredLength) && declaredLength > 1 ? declaredLength : null);

    if (total !== null && total > maxBytes) return { ok: false, sizeBytes: total };

    return { ok: true, sizeBytes: total };
  } catch {
    return { ok: false, sizeBytes: null };
  }
}

export async function buildDownloadOffer(
  shortcode: string,
  canonicalUrl?: string,
): Promise<DownloadOffer> {
  const secret = process.env.DOWNLOAD_TOKEN_SECRET;

  if (!secret) return { available: false, reason: 'disabled' };

  const registryUrl = getAuthorizedMediaFor(shortcode);
  if (registryUrl) {
    const allowedHosts = parseAllowedMediaHosts(process.env.AUTHORIZED_MEDIA_HOSTS);
    const safeUrl = await assertSafeHttpsUrl(registryUrl, { allowedHosts });
    if (!safeUrl.ok) return { available: false, reason: 'not-authorized' };

    const probe = await probeAuthorizedMp4(safeUrl.url);
    if (!probe.ok) return { available: false, reason: 'not-authorized' };

    const expiresAt = Date.now() + DOWNLOAD_TOKEN_TTL_SECONDS * 1000;
    const token = signDownloadToken(
      { shortcode, url: registryUrl, exp: Math.floor(expiresAt / 1000), source: 'registry' },
      secret,
    );

    return {
      available: true,
      downloadUrl: `/api/download?token=${encodeURIComponent(token)}`,
      expiresAt,
      sizeBytes: probe.sizeBytes,
      demo: process.env.DEMO_MEDIA === 'true',
    };
  }

  if (canonicalUrl && isRapidApiConfigured()) {
    const rapidUrl = await resolveReelVideoViaRapidApi(canonicalUrl);
    if (!rapidUrl) return { available: false, reason: 'not-authorized' };

    const safeUrl = await assertSafeHttpsUrl(rapidUrl);
    if (!safeUrl.ok) return { available: false, reason: 'not-authorized' };

    const probe = await probeAuthorizedMp4(safeUrl.url);
    const expiresAt = Date.now() + DOWNLOAD_TOKEN_TTL_SECONDS * 1000;
    const token = signDownloadToken(
      { shortcode, url: rapidUrl, exp: Math.floor(expiresAt / 1000), source: 'rapidapi' },
      secret,
    );

    return {
      available: true,
      downloadUrl: `/api/download?token=${encodeURIComponent(token)}`,
      expiresAt,
      sizeBytes: probe.sizeBytes,
      demo: false,
    };
  }

  return { available: false, reason: 'not-authorized' };
}
