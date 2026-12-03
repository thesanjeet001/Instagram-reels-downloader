import assert from 'node:assert/strict';
import test from 'node:test';

import { extractPermalink, sanitizeOembedPayload } from '../lib/oembed-sanitize.ts';

const REEL = { shortcode: 'CxYz123AbCd', canonicalUrl: 'https://www.instagram.com/reel/CxYz123AbCd/' };

function payload(html, extra = {}) {
  return {
    version: '1.0',
    type: 'rich',
    provider_name: 'Instagram',
    provider_url: 'https://www.instagram.com/',
    width: 658,
    html,
    ...extra,
  };
}

const validHtml = `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/CxYz123AbCd/?utm_source=ig_embed" data-instgrm-version="14"><a href="https://www.instagram.com/reel/CxYz123AbCd/">A post shared by someone</a></blockquote><script async src="//www.instagram.com/embed.js"></script>`;

test('accepts a valid oEmbed payload and derives the embed URL', () => {
  const preview = sanitizeOembedPayload(payload(validHtml), REEL);

  assert.ok(preview);
  assert.equal(preview.shortcode, 'CxYz123AbCd');
  assert.equal(preview.canonicalUrl, REEL.canonicalUrl);
  assert.equal(preview.embedUrl, 'https://www.instagram.com/reel/CxYz123AbCd/embed/');
  assert.equal(preview.providerName, 'Instagram');
  assert.equal(preview.embedType, 'rich');
  assert.equal(preview.width, 658);
  assert.equal('html' in preview, false, 'raw HTML must never be forwarded');
});

test('rejects payloads without embed HTML', () => {
  assert.equal(sanitizeOembedPayload(payload(undefined), REEL), null);
  assert.equal(sanitizeOembedPayload(payload(''), REEL), null);
  assert.equal(sanitizeOembedPayload(payload('<div>not an embed</div>'), REEL), null);
  assert.equal(sanitizeOembedPayload(payload('<blockquote class="other">x</blockquote>'), REEL), null);
  assert.equal(sanitizeOembedPayload(null, REEL), null);
  assert.equal(sanitizeOembedPayload('string', REEL), null);
});

test('rejects unsupported embed types', () => {
  assert.equal(sanitizeOembedPayload(payload(validHtml, { type: 'photo' }), REEL), null);
  assert.ok(sanitizeOembedPayload(payload(validHtml, { type: 'video' }), REEL));
});

test('rejects a permalink that points at a different Reel', () => {
  const otherHtml = validHtml.replaceAll('CxYz123AbCd', 'ZzZz99999Zz');
  assert.equal(sanitizeOembedPayload(payload(otherHtml), REEL), null);
});

test('ignores script and event-handler markup entirely', () => {
  const hostile = `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/CxYz123AbCd/"><img src=x onerror="alert(1)"><script>alert(2)</script><iframe src="javascript:alert(3)"></iframe></blockquote>`;

  const preview = sanitizeOembedPayload(payload(hostile), REEL);
  assert.ok(preview);
  assert.deepEqual(Object.keys(preview).sort(), [
    'canonicalUrl',
    'embedType',
    'embedUrl',
    'providerName',
    'shortcode',
    'width',
  ]);
  assert.equal(preview.embedUrl, 'https://www.instagram.com/reel/CxYz123AbCd/embed/');
});

test('rejects permalinks from other hosts or insecure schemes', () => {
  const evil = `<blockquote class="instagram-media" data-instgrm-permalink="https://evil.example/reel/CxYz123AbCd/"></blockquote>`;
  const insecure = `<blockquote class="instagram-media" data-instgrm-permalink="http://www.instagram.com/reel/CxYz123AbCd/"></blockquote>`;

  assert.equal(extractPermalink(evil), null);
  assert.equal(extractPermalink(insecure), null);
  assert.equal(sanitizeOembedPayload(payload(evil), REEL), null);
  assert.equal(sanitizeOembedPayload(payload(insecure), REEL), null);
});

test('clamps the embed width to the documented range', () => {
  assert.equal(sanitizeOembedPayload(payload(validHtml, { width: 9000 }), REEL).width, 658);
  assert.equal(sanitizeOembedPayload(payload(validHtml, { width: 100 }), REEL).width, 320);
  assert.equal(sanitizeOembedPayload(payload(validHtml, { width: 'nope' }), REEL).width, null);
});

test('decodes escaped ampersands in the permalink', () => {
  const html = `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/CxYz123AbCd/?utm_source=ig_embed&amp;utm_campaign=loading"></blockquote>`;
  assert.equal(
    extractPermalink(html),
    'https://www.instagram.com/reel/CxYz123AbCd/?utm_source=ig_embed&utm_campaign=loading',
  );
});
