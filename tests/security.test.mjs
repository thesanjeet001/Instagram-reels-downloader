import assert from 'node:assert/strict';
import test from 'node:test';

import { isPrivateAddress, isPrivateIPv4, isPrivateIPv6, isSameOriginRequest } from '../lib/security.ts';

const privateIPv4 = [
  '0.0.0.0',
  '10.0.0.1',
  '10.255.255.254',
  '100.64.1.1',
  '127.0.0.1',
  '169.254.169.254',
  '172.16.0.1',
  '172.31.255.255',
  '192.168.0.1',
  '192.0.2.10',
  '198.18.0.1',
  '198.51.100.7',
  '203.0.113.9',
  '224.0.0.1',
  '255.255.255.255',
];

const publicIPv4 = ['1.1.1.1', '8.8.8.8', '172.15.0.1', '172.32.0.1', '93.184.216.34'];

for (const ip of privateIPv4) {
  test(`blocks private IPv4 ${ip}`, () => {
    assert.equal(isPrivateIPv4(ip), true);
    assert.equal(isPrivateAddress(ip), true);
  });
}

for (const ip of publicIPv4) {
  test(`allows public IPv4 ${ip}`, () => {
    assert.equal(isPrivateIPv4(ip), false);
    assert.equal(isPrivateAddress(ip), false);
  });
}

const privateIPv6 = ['::1', '::', 'fe80::1', 'fc00::1', 'fd12:3456::1', 'ff02::1', '2001:db8::1', '::ffff:127.0.0.1', '::ffff:10.0.0.5'];

for (const ip of privateIPv6) {
  test(`blocks private IPv6 ${ip}`, () => {
    assert.equal(isPrivateIPv6(ip), true);
    assert.equal(isPrivateAddress(ip), true);
  });
}

test('allows public IPv6', () => {
  assert.equal(isPrivateIPv6('2606:4700:4700::1111'), false);
  assert.equal(isPrivateAddress('2606:4700:4700::1111'), false);
});

test('treats unparsable addresses as private', () => {
  assert.equal(isPrivateAddress('not-an-ip'), true);
});

function requestWithOrigin(origin, host = 'localhost:3000') {
  const headers = new Headers({ host });
  if (origin) headers.set('origin', origin);
  return new Request('http://localhost:3000/api/preview', { method: 'POST', headers });
}

test('accepts a same-origin request', () => {
  assert.equal(isSameOriginRequest(requestWithOrigin('http://localhost:3000')), true);
});

test('rejects a cross-origin request', () => {
  assert.equal(isSameOriginRequest(requestWithOrigin('https://evil.example')), false);
});

test('accepts requests without an Origin header', () => {
  assert.equal(isSameOriginRequest(requestWithOrigin(null)), true);
});
