/**
 * Optional RapidAPI Instagram Reel video resolver.
 *
 * Activated only when RAPIDAPI_KEY and RAPIDAPI_HOST are configured.
 * Supports arbitrary RapidAPI Instagram downloader endpoints via optional
 * RAPIDAPI_ENDPOINT and RAPIDAPI_METHOD environment variables.
 */

const RAPIDAPI_TIMEOUT_MS = 12_000;

export interface RapidApiConfig {
  apiKey: string;
  host: string;
  endpoint: string;
  method: 'GET' | 'POST';
}

export function getRapidApiConfig(): RapidApiConfig | null {
  const apiKey = process.env.RAPIDAPI_KEY?.trim() ?? '';
  const host = process.env.RAPIDAPI_HOST?.trim() ?? '';
  if (!apiKey || !host) return null;

  const rawEndpoint = process.env.RAPIDAPI_ENDPOINT?.trim() ?? '';
  const method = process.env.RAPIDAPI_METHOD?.trim().toUpperCase() === 'POST' ? 'POST' : 'GET';

  let endpoint: string;
  if (!rawEndpoint) {
    endpoint = `https://${host}/`;
  } else if (rawEndpoint.startsWith('https://')) {
    endpoint = rawEndpoint;
  } else if (rawEndpoint.startsWith('/')) {
    endpoint = `https://${host}${rawEndpoint}`;
  } else {
    endpoint = `https://${host}/${rawEndpoint}`;
  }

  return { apiKey, host, endpoint, method };
}

export function isRapidApiConfigured(): boolean {
  return getRapidApiConfig() !== null;
}

function isLikelyHttpsUrl(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith('https://') && value.length <= 2048;
}

function isLikelyImageUrl(url: string): boolean {
  return /\.(jpe?g|png|webp|gif)(\?|$)/i.test(url);
}

/**
 * Extracts a direct HTTPS video URL from common RapidAPI Instagram downloader
 * JSON response shapes, preferring entries explicitly marked as video/mp4.
 */
export function extractVideoUrlFromPayload(payload: unknown): string | null {
  const candidates: Array<{ url: string; score: number }> = [];
  const visited = new Set<object>();

  function visit(node: unknown, depth: number, inVideoContext: boolean): void {
    if (depth > 6 || node === null || node === undefined) return;

    if (Array.isArray(node)) {
      for (const item of node) {
        visit(item, depth + 1, inVideoContext);
      }
      return;
    }

    if (typeof node !== 'object') return;
    if (visited.has(node)) return;
    visited.add(node);

    const record = node as Record<string, unknown>;
    const typeHint = typeof record.type === 'string' ? record.type.toLowerCase() : '';
    const extHint = typeof record.extension === 'string' ? record.extension.toLowerCase() : '';
    const mimeHint = typeof record.mime === 'string' ? record.mime.toLowerCase() : '';

    const isExplicitImage =
      typeHint === 'image' || typeHint === 'photo' || extHint === 'jpg' || extHint === 'webp';
    const isExplicitVideo =
      inVideoContext ||
      typeHint === 'video' ||
      typeHint === 'mp4' ||
      extHint === 'mp4' ||
      mimeHint.includes('video/mp4');

    if (!isExplicitImage) {
      const videoKeys = ['video_url', 'videoUrl', 'download_url', 'downloadUrl', 'mp4', 'video'];
      for (const key of videoKeys) {
        const val = record[key];
        if (isLikelyHttpsUrl(val) && !isLikelyImageUrl(val)) {
          candidates.push({ url: val, score: 100 });
        }
      }

      const genericKeys = ['media', 'url', 'link', 'src'];
      for (const key of genericKeys) {
        const val = record[key];
        if (isLikelyHttpsUrl(val) && !isLikelyImageUrl(val)) {
          const hasMp4Hint = /\.mp4(\?|$)/i.test(val);
          const score = isExplicitVideo ? 90 : hasMp4Hint ? 80 : 40;
          candidates.push({ url: val, score });
        }
      }
    }

    for (const [key, val] of Object.entries(record)) {
      if (typeof val === 'object' && val !== null) {
        const childVideoContext = isExplicitVideo || /video|media|download/i.test(key);
        visit(val, depth + 1, childVideoContext);
      }
    }
  }

  visit(payload, 0, false);

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.url ?? null;
}

function buildRequestUrl(endpoint: string, reelUrl: string): string {
  if (endpoint.includes('{url}')) {
    return endpoint.replace('{url}', encodeURIComponent(reelUrl));
  }
  const parsed = new URL(endpoint);
  if (!parsed.searchParams.has('url')) {
    parsed.searchParams.set('url', reelUrl);
  }
  return parsed.toString();
}

export async function resolveReelVideoViaRapidApi(canonicalUrl: string): Promise<string | null> {
  const config = getRapidApiConfig();
  if (!config) return null;

  try {
    const requestUrl =
      config.method === 'GET' ? buildRequestUrl(config.endpoint, canonicalUrl) : config.endpoint;

    const headers: Record<string, string> = {
      'x-rapidapi-key': config.apiKey,
      'x-rapidapi-host': config.host,
      accept: 'application/json',
    };

    const init: RequestInit = {
      method: config.method,
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(RAPIDAPI_TIMEOUT_MS),
    };

    if (config.method === 'POST') {
      headers['content-type'] = 'application/json';
      init.body = JSON.stringify({ url: canonicalUrl });
    }

    const response = await fetch(requestUrl, init);
    if (!response.ok) return null;

    const data: unknown = await response.json();
    return extractVideoUrlFromPayload(data);
  } catch {
    return null;
  }
}
