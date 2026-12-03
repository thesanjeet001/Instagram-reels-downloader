# Reel Downloader

A fast, production-oriented Instagram Reels preview tool. Paste a public Reel link, get Instagram's
official oEmbed preview, and download media only when the site operator holds an authorized file.

Built with Next.js (App Router), TypeScript, React and Tailwind CSS v4. No component library; the
only runtime SDK is Firebase, used for Google sign-in.

> **Honest scope:** Instagram's oEmbed response does not include a video file. This project does not
> scrape instagram.com, does not use unofficial APIs, does not accept Instagram credentials, and will
> never fabricate a download link. Out of the box, most Reels produce a preview plus a clear notice. A
> download appears only after you register media you are authorized to serve (see
> [Downloads](#downloads-authorization-model)).

---

## Features

- Server-side URL validation and normalization (rejects other domains, credentials, ports, non-Reel paths).
- Official Meta oEmbed preview; the returned embed HTML is parsed server-side, validated against the requested Reel, and only the official embed URL is used — inside a sandboxed iframe.
- Signed, short-lived download tokens; the browser never supplies a media URL.
- SSRF protection: HTTPS only, no redirects, DNS re-resolution with private/reserved range blocking.
- MIME, size and streaming limits on downloads, enforced even when `Content-Length` is missing.
- Rate limiting on both API routes, same-origin checks for state-changing calls.
- Security headers (CSP, HSTS, frame denial, permissions policy, nosniff, referrer policy).
- Static content pages, one client component, zero third-party scripts by default.
- Full SEO setup: per-page metadata, canonical URLs, Open Graph, Twitter cards, generated OG image,
  sitemap, robots.txt, JSON-LD (WebApplication, WebSite, FAQPage, BreadcrumbList).
- Accessible by construction: semantic landmarks, skip link, labelled controls, live regions, keyboard
  navigation, reduced-motion support, no JS-only FAQ.
- Optional GA4, Search Console verification and AdSense hooks that load nothing unless configured.

---

## Quick start

Requirements: Node.js 20.9+ (22 recommended) and npm.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev                  # http://127.0.0.1:3000
```

The app runs without any environment variables: Instagram's oEmbed endpoint accepts tokenless
requests for public posts. An optional `INSTAGRAM_OEMBED_TOKEN` can raise upstream rate limits.
Set `SITE_PASSWORD` and/or the Firebase config (plus `SESSION_SECRET`) to put the downloader
behind a one-time login — password, Google, or both.

Production:

```bash
npm run build
npm run start
```

Checks:

```bash
npm run typecheck   # tsc --noEmit
npm test            # node --test tests/  (Node 22.18+/24 strips TS types natively)
```

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical origin used in metadata, sitemap and robots. No trailing slash. |
| `SITE_PASSWORD` | No | One-time access password for the downloader. Empty = no login at all. |
| `SESSION_SECRET` | With any login | HMAC secret that signs the remembered session cookie. 32+ random bytes. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | For Google sign-in | Firebase web config (public). |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | For Google sign-in | e.g. `your-project.firebaseapp.com`. |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | For Google sign-in | Firebase project id. |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | No | From the Firebase console. |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | No | From the Firebase console. |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | For Google sign-in | Firebase app id. |
| `FIREBASE_PROJECT_ID` | No | Server-only override for the trusted Firebase project id. |
| `GOOGLE_ALLOWED_EMAILS` | No | Comma-separated allow-list of Google accounts. Empty = any verified account. |
| `INSTAGRAM_OEMBED_TOKEN` | Optional | Meta oEmbed access token. The endpoint is tokenless for public posts since June 2026; a token can raise upstream rate limits. |
| `DOWNLOAD_TOKEN_SECRET` | For downloads | HMAC-SHA256 secret for signed download links. 32+ random bytes. |
| `AUTHORIZED_MEDIA_HOSTS` | For downloads | Comma-separated exact hostnames allowed to serve media. |
| `AUTHORIZED_MEDIA_MAP` | For downloads | JSON map of shortcode → authorized MP4 URL. |
| `MAX_DOWNLOAD_BYTES` | No | Hard ceiling per download, default `52428800` (50 MiB). |
| `NEXT_PUBLIC_GA_ID` | No | GA4 measurement id. Empty = no analytics script. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | No | Emits the Search Console verification meta tag. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | No | Enables AdSense loader and reserved in-flow slot. |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env.local` or real credentials. `.gitignore` already excludes the `.env*` family.

---

## One-time access login

Set a shared access password to keep the downloader behind a login that is asked only once:

```dotenv
SITE_PASSWORD=<the password you hand out>
SESSION_SECRET=<64-char hex>
```

1. The first visit to `/` is redirected to `/login`, which asks for `SITE_PASSWORD`.
2. A correct password sets an `HttpOnly`, `SameSite=Lax` cookie signed with `SESSION_SECRET`,
   valid for 400 days (the browser maximum), so that browser is not asked again.
3. The cookie is verified on the server for `/`, `/api/preview` and `/api/download`. There is no
   session store, no account and no email address; the password itself is never stored.
4. `POST /api/auth/login` is rate limited (10 attempts per 15 minutes per client) and the header's
   "Sign out" clears the cookie through `POST /api/auth/logout`.
5. Leave `SITE_PASSWORD` empty to disable the login entirely. Informational pages stay public in
   either case, so the site remains indexable.

### Google sign-in

Add the Firebase web config to show a "Continue with Google" button on `/login`:

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
GOOGLE_ALLOWED_EMAILS=you@gmail.com   # optional
```

1. `components/GoogleSignIn.tsx` opens the Firebase popup and sends the resulting ID token to
   `POST /api/auth/google`. The browser never decides who is allowed in.
2. The server verifies the RS256 token against Google's published certificates (cached for an hour):
   signature, `iss`, `aud`, expiry and subject. With `GOOGLE_ALLOWED_EMAILS` set, the token's email
   must also be verified and on the list.
3. On success it issues the same signed session cookie as the access password, so that browser is
   remembered for 400 days. "Sign out" in the header ends it.
4. `NEXT_PUBLIC_*` Firebase values are baked in at build time, so set them before `npm run build`.
5. In the Firebase console, enable Google under Authentication → Sign-in method and add your domain
   (`localhost`, `127.0.0.1`, your production host) under Authentication → Settings → Authorized domains.
6. Firebase Analytics is intentionally not loaded; the site keeps loading no third-party analytics
   unless `NEXT_PUBLIC_GA_ID` is set.

---

## Downloads authorization model

The download route accepts **no URLs from the client**. It accepts a single signed token that encodes
the Reel shortcode, the exact media URL and an expiry timestamp.

1. `POST /api/preview` validates the Reel and looks up the shortcode in `AUTHORIZED_MEDIA_MAP`.
2. The URL must be HTTPS on a host listed in `AUTHORIZED_MEDIA_HOSTS`, with no credentials and no custom port.
3. The server resolves the host and rejects private, loopback, link-local, CGNAT, multicast and reserved addresses.
4. A single-byte range request confirms the source returns `video/mp4` and its size is within the limit.
5. Only then is a token issued: `HMAC-SHA256` over `{shortcode, url, exp}`, valid for 10 minutes.
6. `GET /api/download?token=...` re-verifies the signature, re-checks the registry, re-runs the SSRF
   guard, refuses redirects, re-validates MIME and size, and streams the file.

Example for a deployment where you own the files:

```dotenv
AUTHORIZED_MEDIA_HOSTS=cdn.your-domain.example
AUTHORIZED_MEDIA_MAP={"CxYz123AbCd":{"url":"https://cdn.your-domain.example/reels/cxyz123abcd.mp4"}}
DOWNLOAD_TOKEN_SECRET=<64-char hex>
```

If the secret is missing, downloads are disabled and the API explains that previews still work. If no
entry exists for the Reel, the UI shows:

> Preview is available, but a downloadable video file could not be provided. Only download media you own or have permission to save.

There is intentionally no fallback that guesses or scrapes a media URL.

### Local demo mode

To see the full flow — preview, then a file saved straight into the browser's Downloads folder —
without owning media yet, register one public sample clip and set `DEMO_MEDIA=true`:

```dotenv
DEMO_MEDIA=true
DOWNLOAD_TOKEN_SECRET=<64-char hex>
AUTHORIZED_MEDIA_HOSTS=samplelib.com
AUTHORIZED_MEDIA_MAP={"C2mwxDYvQju":{"url":"https://samplelib.com/mp4/sample-5s.mp4"}}
```

With the flag on, the result card labels the offered file as a bundled sample clip, because the
downloaded video is not the Reel shown in the preview. Remove `DEMO_MEDIA` (or set it to `false`)
in production.

---

## API

### `POST /api/preview`

```json
{ "url": "https://www.instagram.com/reel/CxYz123AbCd/" }
```

Success `200`:

```json
{
  "ok": true,
  "reel": {
    "shortcode": "CxYz123AbCd",
    "canonicalUrl": "https://www.instagram.com/reel/CxYz123AbCd/",
    "embedUrl": "https://www.instagram.com/reel/CxYz123AbCd/embed/",
    "providerName": "Instagram",
    "embedType": "rich",
    "width": 658
  },
  "download": { "available": false, "reason": "not-authorized" }
}
```

Error `400 | 403 | 422 | 429 | 502`:

```json
{ "ok": false, "error": { "code": "UNSUPPORTED_HOST", "message": "Only Instagram links are supported..." } }
```

Codes: `EMPTY`, `INVALID_URL`, `UNSUPPORTED_HOST`, `UNSUPPORTED_PATH`, `TOO_LONG`, `INVALID_REQUEST`,
`FORBIDDEN`, `RATE_LIMITED`, `PREVIEW_UNAVAILABLE`, `UPSTREAM_ERROR`.

### `GET /api/download?token=…`

`200` streams `video/mp4` with `Content-Disposition: attachment`. Errors are JSON with codes
`INVALID_TOKEN`, `NOT_AUTHORIZED`, `DOWNLOADS_DISABLED`, `UNSUPPORTED_MEDIA`, `FILE_TOO_LARGE`,
`FILE_UNAVAILABLE`, `UPSTREAM_ERROR`, `RATE_LIMITED`.

All API responses are `Cache-Control: no-store` and `X-Robots-Tag: noindex`.

---

## Project structure

```
app/
  api/preview/route.ts     validated preview endpoint (rate limited, same-origin)
  api/download/route.ts    token-gated MP4 streaming endpoint
  api/auth/*               login, google, logout and session-status endpoints
  login/page.tsx            one-time login: Google and/or access password (noindex)
  layout.tsx               fonts, metadata, header/footer, analytics hook
  page.tsx                 homepage: hero, features, steps, FAQ, JSON-LD
  about|contact|privacy|terms|dmca|how-to-use/page.tsx
  opengraph-image.tsx      generated 1200x630 social card
  sitemap.ts robots.ts icon.svg error.tsx not-found.tsx globals.css
components/                Header, Footer, ReelDownloader, Faq, Steps, cards, icons
lib/
  auth-token.ts            signed sessions + constant-time password check (unit tested)
  session.ts               cookie and env plumbing for the one-time login
  firebase-config.ts       public Firebase config and Google allow-list parsing
  firebase-token.ts        RS256 Firebase ID token verification (unit tested)
  firebase-client.ts       client-only Firebase app + Google popup
  google-certs.ts          cached Google public certificates
  instagram.ts             pure URL parsing/normalisation (client + server)
  oembed.ts                Meta oEmbed client and share-link resolution
  oembed-sanitize.ts       turns oEmbed HTML into a validated embed URL (unit tested)
  media.ts                 authorized registry + HMAC download tokens
  media-check.ts           availability probe that produces a download offer
  security.ts              IP classification, SSRF guard, same-origin check
  rate-limit.ts            fixed-window in-memory limiter
  types.ts site.ts faq.ts  shared types, site config, FAQ data
tests/                     node:test suites for parsing, security and tokens
```

---

## Security notes

- **CSP** is emitted in production only (dev HMR needs `unsafe-eval`). `script-src` allows inline
  bootstrap scripts that Next injects; no other origins except the optional analytics/ads hosts.
- **Rate limits** are per instance and in memory: 20 previews and 10 downloads per minute per client.
  For multi-instance deployments, back `lib/rate-limit.ts` with Redis or a Durable Object.
- **Client identity** uses `x-forwarded-for` / `x-real-ip`. Only trust these behind a proxy you control;
  otherwise rotate to a hashed cookie or authenticated identity.
- **SSRF** defence is layered: allow-listed hostname, HTTPS-only, no credentials, no custom port, DNS
  resolution with private-range rejection, and `redirect: 'error'` so a 30x cannot escape the allow-list.
- **Download integrity**: signature verification uses `timingSafeEqual`; the media URL is re-derived from
  the registry rather than trusted from the token alone; the byte counter aborts oversized streams.
- **No secrets in the browser**: only `NEXT_PUBLIC_*` values reach the client.
- **Google sign-in**: the ID token is verified server-side with RS256 against Google's published
  certificates, and its algorithm, issuer, audience, expiry and subject are all checked. Sessions are
  only issued after that verification, never from a client-side "logged in" flag.

### Known trade-offs

- `script-src 'unsafe-inline'` is needed for Next's inline bootstrap. Moving to a nonce-based CSP
  requires a middleware that sets a per-request nonce.
- In-memory caches (preview cache, rate limiter) reset on redeploy and are not shared between instances.

---

## Performance notes

- Informational pages are fully static; the homepage is static HTML with one small client component.
- Fonts are self-hosted at build time via `next/font` with `display: swap` and preload, so there is no
  external font request and no layout shift from font loading.
- Icons are inline SVG. No icon library, no UI kit, no animation library.
- The FAQ uses native `<details>` elements, so it ships no JavaScript.
- Result cards reserve their dimensions (fixed embed aspect ratio, `min-height` on the hint area,
  skeleton with the final layout), keeping CLS low.
- API responses are never cached; the static assets and pages use Next's immutable asset caching plus
  long-lived caching for brand images (`next.config.ts`).
- Third-party scripts load with `afterInteractive` and only when their env vars are set.

Lighthouse scores and Core Web Vitals must be measured on your deployment; they depend on hosting,
network and whether analytics/ads are enabled. This repository makes no guaranteed score claims.

---

## SEO configuration

- Homepage title/description exactly as specified in the brief; each page has its own metadata and canonical.
- `app/sitemap.ts` and `app/robots.ts` generate `/sitemap.xml` and `/robots.txt` from `NEXT_PUBLIC_SITE_URL`.
- `app/opengraph-image.tsx` builds the 1200×630 social card at build time; Twitter falls back to it.
- Structured data: `WebApplication`, `WebSite`, `FAQPage` (generated from `lib/faq.ts`, so it always
  matches the visible FAQ) and `BreadcrumbList` on inner pages.
- Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to emit the Search Console tag, then submit the sitemap.

---

## Deployment

### Vercel

1. Push the repository to GitHub and import it in Vercel.
2. Add the environment variables from `.env.example` (at minimum `NEXT_PUBLIC_SITE_URL`).
3. Deploy. `.next` output is detected automatically.

### Node / VPS

```bash
npm ci
npm run build
NODE_ENV=production PORT=3000 npm run start
```

Put Nginx or Caddy in front for TLS. Forward `X-Forwarded-For` and `X-Forwarded-Proto`, and keep the
app on loopback (`HOSTNAME=127.0.0.1`). Example Nginx snippet:

```nginx
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
}
```

### Docker

```bash
docker build -t reel-downloader .
docker run --rm -p 3000:3000 --env-file .env.production reel-downloader
```

The image is multi-stage, runs as a non-root user and includes a health check against `/`.

### Before going live

1. Replace the brand name/contacts in `lib/site.ts` and the email addresses in the legal pages.
2. Set `NEXT_PUBLIC_SITE_URL` to the real origin so canonicals, sitemap and OG URLs are correct.
3. Optionally add `INSTAGRAM_OEMBED_TOKEN` for higher oEmbed rate limits.
4. Configure the download registry only for media you are allowed to distribute.
5. Review the legal pages with someone qualified in your jurisdiction.

---

## Customization

- **Brand**: `components/Logo.tsx` and `lib/site.ts`.
- **Colours**: `@theme` tokens in `app/globals.css` (`--color-brand`, `--color-ink`, …).
- **FAQ**: `lib/faq.ts` — the page and the JSON-LD read from the same array.
- **Analytics/ads**: set the public env vars; leave them empty to ship no third-party scripts.

---

## Limitations and compliance

- Private, followers-only, age-restricted and region-restricted Reels cannot be previewed or downloaded.
- Instagram may throttle or block oEmbed requests; the UI reports that instead of pretending otherwise.
- Download availability depends entirely on the operator's authorized media registry.
- Public availability is not a licence. Users are responsible for respecting creators' rights; see the
  in-app copyright and DMCA policy.
- This project is not affiliated with Instagram or Meta.
