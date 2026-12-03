/**
 * Network and request hardening helpers.
 *
 * Kept dependency-free (apart from Node built-ins) so it can be unit tested
 * directly and reused by every server route that performs outbound requests.
 */

import { isIP } from 'node:net';

/* -------------------------------------------------------------------------- */
/* IP address classification                                                  */
/* -------------------------------------------------------------------------- */

type Cidr = readonly [string, number];

/**
 * IPv4 ranges that must never be reachable from an outbound media request:
 * this-network, private, carrier-grade NAT, loopback, link-local, documentation,
 * benchmarking, multicast and reserved space.
 */
const BLOCKED_IPV4: readonly Cidr[] = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
];

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;

  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = value * 256 + octet;
  }
  return value;
}

function inCidr(ip: string, cidr: Cidr): boolean {
  const ipInt = ipv4ToInt(ip);
  const baseInt = ipv4ToInt(cidr[0]);
  if (ipInt === null || baseInt === null) return false;

  const mask = cidr[1] === 0 ? 0 : (0xffffffff << (32 - cidr[1])) >>> 0;
  return ((ipInt & mask) >>> 0) === ((baseInt & mask) >>> 0);
}

export function isPrivateIPv4(ip: string): boolean {
  return BLOCKED_IPV4.some((cidr) => inCidr(ip, cidr));
}

export function isPrivateIPv6(ip: string): boolean {
  const address = ip.toLowerCase().replace(/^\[/, '').replace(/\]$/, '').split('%')[0] ?? '';

  if (address.length === 0) return true;

  // IPv4-mapped / IPv4-compatible forms such as ::ffff:127.0.0.1
  const mapped = address.match(/(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/);
  if (mapped && mapped[1]) return isPrivateIPv4(mapped[1]);

  if (address === '::' || address === '::1') return true;

  // Unique local (fc00::/7), link local (fe80::/10), multicast (ff00::/8),
  // discard-only (100::/64) and documentation (2001:db8::/32).
  if (/^f[cd]/.test(address)) return true;
  if (/^fe[89ab]/.test(address)) return true;
  if (/^ff/.test(address)) return true;
  if (address.startsWith('100:')) return true;
  if (address.startsWith('2001:db8')) return true;

  return false;
}

/** True when the literal address must not be contacted. */
export function isPrivateAddress(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return isPrivateIPv4(ip);
  if (version === 6) return isPrivateIPv6(ip);
  return true;
}

/* -------------------------------------------------------------------------- */
/* Outbound URL safety (SSRF)                                                 */
/* -------------------------------------------------------------------------- */

export type SafeUrlResult =
  | { ok: true; url: URL; addresses: string[] }
  | { ok: false; reason: string };

interface SafeUrlOptions {
  /** Extra hostnames that are allowed, in addition to the SSRF checks. */
  allowedHosts?: readonly string[];
}

/**
 * Validates an outbound URL before it is fetched:
 *  - https only, default port only, no embedded credentials
 *  - hostname must be on the allow-list when one is provided
 *  - the hostname must not be an IP literal
 *  - DNS resolution must return only public addresses
 *
 * Callers must additionally use `redirect: 'error'` (or 'manual') so a 30x
 * response cannot bounce the request into a private network.
 */
export async function assertSafeHttpsUrl(
  rawUrl: string,
  options: SafeUrlOptions = {},
): Promise<SafeUrlResult> {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.length > 2048) {
    return { ok: false, reason: 'invalid-url' };
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return { ok: false, reason: 'invalid-url' };
  }

  if (url.protocol !== 'https:') return { ok: false, reason: 'insecure-protocol' };
  if (url.username || url.password) return { ok: false, reason: 'credentials-in-url' };
  if (url.port && url.port !== '443') return { ok: false, reason: 'unexpected-port' };

  const host = url.hostname.toLowerCase().replace(/\.$/, '');

  if (!host || !/^[a-z0-9.-]+$/.test(host)) return { ok: false, reason: 'invalid-host' };
  if (isIP(host) !== 0) return { ok: false, reason: 'ip-literal-host' };

  if (options.allowedHosts && !options.allowedHosts.includes(host)) {
    return { ok: false, reason: 'host-not-allowed' };
  }

  try {
    const { lookup } = await import('node:dns/promises');
    const records = await lookup(host, { all: true, verbatim: true });

    if (records.length === 0) return { ok: false, reason: 'dns-empty' };

    const addresses = records.map((record) => record.address);
    if (addresses.some((address) => isPrivateAddress(address))) {
      return { ok: false, reason: 'private-address' };
    }

    return { ok: true, url, addresses };
  } catch {
    return { ok: false, reason: 'dns-failure' };
  }
}

/* -------------------------------------------------------------------------- */
/* Request helpers                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Cheap same-origin check for state-changing requests. Browsers always send
 * `Origin` on cross-site POSTs, so a mismatched origin means a cross-site
 * request from a browser. Requests without an Origin header (curl, server to
 * server) pass through and are still protected by the rate limiter.
 */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;

  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost ?? request.headers.get('host');
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Best-effort client identifier for rate limiting. */
export function getClientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  return request.headers.get('x-real-ip') ?? 'unknown';
}
