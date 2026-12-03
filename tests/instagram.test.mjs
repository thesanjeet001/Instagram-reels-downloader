import assert from 'node:assert/strict';
import test from 'node:test';

import { parseInstagramReelUrl } from '../lib/instagram.ts';

const accepted = [
  ['https://www.instagram.com/reel/CxYz123AbCd/', 'CxYz123AbCd'],
  ['https://instagram.com/reel/CxYz123AbCd', 'CxYz123AbCd'],
  ['https://www.instagram.com/reel/CxYz123AbCd/?igsh=MWx4b2V0&utm_source=ig_web_copy_link', 'CxYz123AbCd'],
  ['https://m.instagram.com/reels/CxYz123AbCd/', 'CxYz123AbCd'],
  ['instagram.com/reel/CxYz123AbCd/', 'CxYz123AbCd'],
  ['  https://www.instagram.com/reel/CxYz123AbCd/embed/captioned/  ', 'CxYz123AbCd'],
];

for (const [input, shortcode] of accepted) {
  test(`accepts ${input}`, () => {
    const result = parseInstagramReelUrl(input);
    assert.equal(result.ok, true, `expected ${input} to be accepted`);
    assert.equal(result.kind, 'reel');
    assert.equal(result.shortcode, shortcode);
    assert.equal(result.canonicalUrl, `https://www.instagram.com/reel/${shortcode}/`);
  });
}

test('accepts supported share links', () => {
  const result = parseInstagramReelUrl('https://www.instagram.com/share/reel/BAH123xyz/');
  assert.equal(result.ok, true);
  assert.equal(result.kind, 'share');
  assert.equal(result.shareUrl, 'https://www.instagram.com/share/reel/BAH123xyz/');
});

const rejected = [
  ['', 'EMPTY'],
  ['   ', 'EMPTY'],
  ['https://example.com/reel/CxYz123AbCd/', 'UNSUPPORTED_HOST'],
  ['https://instagram.com.evil.example/reel/CxYz123AbCd/', 'UNSUPPORTED_HOST'],
  ['https://www.notinstagram.com/reel/CxYz123AbCd/', 'UNSUPPORTED_HOST'],
  ['https://www.instagram.com/p/CxYz123AbCd/', 'UNSUPPORTED_PATH'],
  ['https://www.instagram.com/stories/someone/12345/', 'UNSUPPORTED_PATH'],
  ['https://www.instagram.com/someone/', 'UNSUPPORTED_PATH'],
  ['https://www.instagram.com/reel/', 'UNSUPPORTED_PATH'],
  ['https://www.instagram.com/reel/ab/', 'UNSUPPORTED_PATH'],
  ['https://www.instagram.com/reel/has.dots/', 'UNSUPPORTED_PATH'],
  ['https://www.instagram.com/share/abc', 'UNSUPPORTED_PATH'],
  ['javascript:alert(1)', 'INVALID_URL'],
  ['https://user:pass@www.instagram.com/reel/CxYz123AbCd/', 'INVALID_URL'],
  ['https://www.instagram.com:8443/reel/CxYz123AbCd/', 'INVALID_URL'],
  [`https://www.instagram.com/reel/${'a'.repeat(2100)}/`, 'TOO_LONG'],
];

for (const [input, code] of rejected) {
  test(`rejects ${JSON.stringify(input.slice(0, 48))} with ${code}`, () => {
    const result = parseInstagramReelUrl(input);
    assert.equal(result.ok, false);
    assert.equal(result.code, code);
    assert.equal(typeof result.message, 'string');
    assert.ok(result.message.length > 10);
  });
}
