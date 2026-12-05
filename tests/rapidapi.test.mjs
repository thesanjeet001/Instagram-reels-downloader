import assert from 'node:assert/strict';
import test from 'node:test';

import { signDownloadToken, verifyDownloadToken } from '../lib/media.ts';
import { extractVideoUrlFromPayload, getRapidApiConfig } from '../lib/rapidapi.ts';

const SECRET = 'test-secret-do-not-use-in-production-0123456789';

test('extracts video_url from top-level and nested RapidAPI payloads', () => {
  assert.equal(
    extractVideoUrlFromPayload({ video_url: 'https://cdninstagram.com/v/reel.mp4' }),
    'https://cdninstagram.com/v/reel.mp4',
  );

  assert.equal(
    extractVideoUrlFromPayload({
      data: {
        thumbnail: 'https://cdninstagram.com/thumb.jpg',
        videoUrl: 'https://scontent.cdninstagram.com/video.mp4?dl=1',
      },
    }),
    'https://scontent.cdninstagram.com/video.mp4?dl=1',
  );
});

test('prefers video/mp4 entries over images in media arrays', () => {
  const payload = {
    medias: [
      { type: 'image', extension: 'jpg', url: 'https://cdninstagram.com/cover.jpg' },
      { type: 'video', extension: 'mp4', url: 'https://cdninstagram.com/reel.mp4' },
    ],
  };

  assert.equal(extractVideoUrlFromPayload(payload), 'https://cdninstagram.com/reel.mp4');
});

test('ignores non-https or image-only payloads', () => {
  assert.equal(
    extractVideoUrlFromPayload({
      video_url: 'http://insecure.example.com/reel.mp4',
      thumbnail: 'https://cdninstagram.com/cover.jpg',
    }),
    null,
  );
});

test('reads RapidAPI config only when key and host are both set', () => {
  const prevKey = process.env.RAPIDAPI_KEY;
  const prevHost = process.env.RAPIDAPI_HOST;
  const prevEndpoint = process.env.RAPIDAPI_ENDPOINT;
  const prevMethod = process.env.RAPIDAPI_METHOD;

  try {
    delete process.env.RAPIDAPI_KEY;
    delete process.env.RAPIDAPI_HOST;
    assert.equal(getRapidApiConfig(), null);

    process.env.RAPIDAPI_KEY = 'test-key';
    process.env.RAPIDAPI_HOST = 'example.p.rapidapi.com';
    process.env.RAPIDAPI_ENDPOINT = '/get-info-rapidapi';
    process.env.RAPIDAPI_METHOD = 'post';

    assert.deepEqual(getRapidApiConfig(), {
      apiKey: 'test-key',
      host: 'example.p.rapidapi.com',
      endpoint: 'https://example.p.rapidapi.com/get-info-rapidapi',
      method: 'POST',
    });
  } finally {
    if (prevKey === undefined) delete process.env.RAPIDAPI_KEY;
    else process.env.RAPIDAPI_KEY = prevKey;

    if (prevHost === undefined) delete process.env.RAPIDAPI_HOST;
    else process.env.RAPIDAPI_HOST = prevHost;

    if (prevEndpoint === undefined) delete process.env.RAPIDAPI_ENDPOINT;
    else process.env.RAPIDAPI_ENDPOINT = prevEndpoint;

    if (prevMethod === undefined) delete process.env.RAPIDAPI_METHOD;
    else process.env.RAPIDAPI_METHOD = prevMethod;
  }
});

test('round-trips rapidapi token source without breaking registry tokens', () => {
  const now = 1_700_000_000_000;
  const rapidToken = signDownloadToken(
    {
      shortcode: 'CxYz123AbCd',
      url: 'https://cdninstagram.com/reel.mp4',
      exp: Math.floor(now / 1000) + 600,
      source: 'rapidapi',
    },
    SECRET,
    now,
  );

  const verifiedRapid = verifyDownloadToken(rapidToken, SECRET, now);
  assert.equal(verifiedRapid?.source, 'rapidapi');

  const defaultToken = signDownloadToken(
    {
      shortcode: 'CxYz123AbCd',
      url: 'https://cdn.example.com/reel.mp4',
      exp: Math.floor(now / 1000) + 600,
    },
    SECRET,
    now,
  );

  const verifiedDefault = verifyDownloadToken(defaultToken, SECRET, now);
  assert.equal(verifiedDefault?.source, 'registry');
});
