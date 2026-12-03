import assert from 'node:assert/strict';
import test from 'node:test';

import {
  isAuthorizedMediaUrl,
  parseAllowedMediaHosts,
  parseAuthorizedMediaMap,
  signDownloadToken,
  verifyDownloadToken,
} from '../lib/media.ts';

const SECRET = 'test-secret-do-not-use-in-production-0123456789';
const SHORTCODE = 'CxYz123AbCd';
const MEDIA_URL = 'https://cdn.example.com/reels/cxyz123abcd.mp4';

test('requires HTTPS and an allow-listed host', () => {
  assert.equal(isAuthorizedMediaUrl(MEDIA_URL, ['cdn.example.com']), true);
  assert.equal(isAuthorizedMediaUrl('http://cdn.example.com/a.mp4', ['cdn.example.com']), false);
  assert.equal(isAuthorizedMediaUrl(MEDIA_URL, ['other.example.com']), false);
  assert.equal(isAuthorizedMediaUrl('https://cdn.example.com:8443/a.mp4', ['cdn.example.com']), false);
  assert.equal(
    isAuthorizedMediaUrl('https://user:pass@cdn.example.com/a.mp4', ['cdn.example.com']),
    false,
  );
  assert.equal(isAuthorizedMediaUrl('https://127.0.0.1/a.mp4', ['127.0.0.1']), false);
  assert.equal(isAuthorizedMediaUrl('not a url', ['cdn.example.com']), false);
});

test('parses and de-duplicates the host allow-list', () => {
  const hosts = parseAllowedMediaHosts(' CDN.Example.com, cdn.example.com ,, bad_host, *.example.com ');
  assert.deepEqual(hosts, ['cdn.example.com']);
});

test('parses both supported registry shapes and drops invalid entries', () => {
  const map = parseAuthorizedMediaMap(
    JSON.stringify({
      CxYz123AbCd: { url: MEDIA_URL },
      AbCdE12345: 'https://cdn.example.com/b.mp4',
      'bad key': { url: 'https://cdn.example.com/c.mp4' },
      MissingUrl: { nope: true },
    }),
  );

  assert.equal(map.size, 2);
  assert.equal(map.get(SHORTCODE), MEDIA_URL);
  assert.equal(map.get('AbCdE12345'), 'https://cdn.example.com/b.mp4');
});

test('returns an empty map for malformed configuration', () => {
  assert.equal(parseAuthorizedMediaMap('{oops').size, 0);
  assert.equal(parseAuthorizedMediaMap('[]').size, 0);
  assert.equal(parseAuthorizedMediaMap(undefined).size, 0);
});

test('signs and verifies a download token', () => {
  const token = signDownloadToken({ shortcode: SHORTCODE, url: MEDIA_URL, exp: 0 }, SECRET);
  const payload = verifyDownloadToken(token, SECRET);

  assert.ok(payload);
  assert.equal(payload.shortcode, SHORTCODE);
  assert.equal(payload.url, MEDIA_URL);
  assert.ok(payload.exp > Math.floor(Date.now() / 1000));
});

test('rejects a tampered payload', () => {
  const token = signDownloadToken({ shortcode: SHORTCODE, url: MEDIA_URL, exp: 0 }, SECRET);
  const [, signature] = token.split('.');
  const forgedBody = Buffer.from(
    JSON.stringify({ s: 'FakeCode123', u: MEDIA_URL, e: Math.floor(Date.now() / 1000) + 600 }),
  ).toString('base64url');

  assert.equal(verifyDownloadToken(`${forgedBody}.${signature}`, SECRET), null);
});

test('rejects a tampered signature and the wrong secret', () => {
  const token = signDownloadToken({ shortcode: SHORTCODE, url: MEDIA_URL, exp: 0 }, SECRET);
  assert.equal(verifyDownloadToken(`${token}x`, SECRET), null);
  assert.equal(verifyDownloadToken(token, 'another-secret'), null);
});

test('rejects expired tokens', () => {
  const past = Math.floor(Date.now() / 1000) - 60;
  const token = signDownloadToken({ shortcode: SHORTCODE, url: MEDIA_URL, exp: past }, SECRET);
  assert.equal(verifyDownloadToken(token, SECRET), null);
});

test('rejects malformed tokens', () => {
  assert.equal(verifyDownloadToken('', SECRET), null);
  assert.equal(verifyDownloadToken('nodot', SECRET), null);
  assert.equal(verifyDownloadToken('.', SECRET), null);
  assert.equal(verifyDownloadToken('a.b.c', SECRET), null);
  assert.equal(verifyDownloadToken('abc.def', ''), null);
});
