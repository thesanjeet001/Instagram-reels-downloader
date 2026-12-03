/**
 * Google's public certificates for Firebase ID tokens.
 *
 * The document is a JSON map of `kid` -> X.509 certificate. It is cached in
 * memory for an hour (or less when Google asks) so sign-ins are not slowed down
 * by a fetch each time. Only this one hard-coded URL is ever requested.
 */

const CERT_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const DEFAULT_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let cache: CertCache | null = null;

function parseMaxAge(header: string | null): number {
  if (!header) return DEFAULT_TTL_MS;

  const match = header.match(/max-age=(\d+)/i);
  if (!match || !match[1]) return DEFAULT_TTL_MS;

  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) return DEFAULT_TTL_MS;

  return Math.min(seconds * 1000, DEFAULT_TTL_MS);
}

export async function getGoogleCertificates(): Promise<Record<string, string> | null> {
  if (cache && cache.expiresAt > Date.now()) return cache.certs;

  try {
    const response = await fetch(CERT_URL, {
      redirect: 'error',
      cache: 'no-store',
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) return null;

    const body: unknown = await response.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

    const certs: Record<string, string> = {};
    for (const [kid, value] of Object.entries(body as Record<string, unknown>)) {
      if (typeof value === 'string' && value.includes('BEGIN CERTIFICATE')) {
        certs[kid] = value;
      }
    }

    if (Object.keys(certs).length === 0) return null;

    cache = { certs, expiresAt: Date.now() + parseMaxAge(response.headers.get('cache-control')) };

    return certs;
  } catch {
    return null;
  }
}
