# Reel Downloader (mobile)

Expo (React Native) client for the Reel Downloader backend.

## Run

```bash
cd mobile
npm install
npx expo start
```

Then scan the QR code with Expo Go (Android/iOS) or run `npm run android` / `npm run ios`.

## Backend URL

The app talks to the deployed site by default:

`https://instagram-reels-downloader-chi-one.vercel.app`

Change it on the first screen (Backend URL) and tap "Save URL" if you self-host.

## Auth

The app uses the same access password as the website. On login it sends `x-client: mobile` and stores the returned session token in SecureStore, then sends it as `Authorization: Bearer <token>` on every request. Google sign-in is not implemented in the mobile client yet; use the access password (or leave `SITE_PASSWORD` empty on the backend to make the site open).

## Download

"Download MP4" fetches `/api/download?token=...` with the bearer token, saves the file to the cache, then opens the system share sheet so you can save it to Photos/Files.
