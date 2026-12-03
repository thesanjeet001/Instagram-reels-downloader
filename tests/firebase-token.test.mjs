import assert from 'node:assert/strict';
import { createSign, generateKeyPairSync } from 'node:crypto';
import test from 'node:test';

import { verifyFirebaseIdToken } from '../lib/firebase-token.ts';

const PROJECT_ID = 'instagram-video-download-80b01';
const KID = 'test-kid';
const NOW = Date.UTC(2026, 11, 3);

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const PUBLIC_PEM = publicKey.export({ type: 'spki', format: 'pem' });

const base64url = (value) => Buffer.from(value).toString('base64url');

function makeToken(payload, { alg = 'RS256', kid = KID, badSignature = false } = {}) {
  const header = base64url(JSON.stringify({ alg, kid, typ: 'JWT' }));
  const body = base64url(JSON.stringify(payload));
  const signingInput = `${header}.${body}`;

  const signature = badSignature
    ? base64url('forged-signature')
    : createSign('RSA-SHA256').update(signingInput).sign(privateKey).toString('base64url');

  return `${signingInput}.${signature}`;
}

function validPayload(overrides = {}) {
  return {
    iss: `https://securetoken.google.com/${PROJECT_ID}`,
    aud: PROJECT_ID,
    sub: 'firebase-uid-123',
    iat: Math.floor(NOW / 1000) - 10,
    exp: Math.floor(NOW / 1000) + 3600,
    email: 'Owner@Example.com',
    email_verified: true,
    ...overrides,
  };
}

function verify(token, extra = {}) {
  return verifyFirebaseIdToken(token, {
    projectId: PROJECT_ID,
    certs: { [KID]: PUBLIC_PEM },
    now: NOW,
    ...extra,
  });
}

test('accepts a signed token and normalises the email', () => {
  const payload = verify(makeToken(validPayload()));

  assert.ok(payload);
  assert.equal(payload.sub, 'firebase-uid-123');
  assert.equal(payload.email, 'owner@example.com');
  assert.equal(payload.emailVerified, true);
});

test('rejects a token from another project or issuer', () => {
  assert.equal(verify(makeToken(validPayload({ aud: 'someone-else' }))), null);
  assert.equal(
    verify(makeToken(validPayload({ iss: 'https://securetoken.google.com/someone-else' }))),
    null,
  );
  assert.equal(verify(makeToken(validPayload({ iss: undefined }))), null);
});

test('rejects expired and future-issued tokens', () => {
  const nowSeconds = Math.floor(NOW / 1000);
  assert.equal(verify(makeToken(validPayload({ exp: nowSeconds - 1 }))), null);
  assert.equal(verify(makeToken(validPayload({ exp: undefined }))), null);
  assert.equal(verify(makeToken(validPayload({ iat: nowSeconds + 600 }))), null);
  assert.equal(verify(makeToken(validPayload({ iat: undefined }))), null);
});

test('rejects unsigned, forged and malformed tokens', () => {
  assert.equal(verify(makeToken(validPayload(), { alg: 'none' })), null);
  assert.equal(verify(makeToken(validPayload(), { alg: 'HS256' })), null);
  assert.equal(verify(makeToken(validPayload(), { badSignature: true })), null);
  assert.equal(verify(makeToken(validPayload(), { kid: 'unknown-kid' })), null);

  assert.equal(verify(''), null);
  assert.equal(verify('nodots'), null);
  assert.equal(verify('a.b.c'), null);
  assert.equal(verify('..'), null);
});

test('rejects a token whose payload was swapped after signing', () => {
  const token = makeToken(validPayload());
  const [header, , signature] = token.split('.');
  const forgedBody = base64url(JSON.stringify(validPayload({ sub: 'another-user' })));

  assert.equal(verify(`${header}.${forgedBody}.${signature}`), null);
});

test('enforces the optional email allow-list', () => {
  assert.ok(verify(makeToken(validPayload()), { allowedEmails: ['owner@example.com'] }));
  assert.equal(verify(makeToken(validPayload()), { allowedEmails: ['someone@example.com'] }), null);

  // An allow-list requires a verified email; unverified or missing emails fail.
  assert.equal(
    verify(makeToken(validPayload({ email_verified: false })), {
      allowedEmails: ['owner@example.com'],
    }),
    null,
  );
  assert.equal(
    verify(makeToken(validPayload({ email: undefined })), { allowedEmails: ['owner@example.com'] }),
    null,
  );
});
