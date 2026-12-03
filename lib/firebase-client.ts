'use client';

import { getApps, initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInWithPopup, type Auth } from 'firebase/auth';

import { firebaseConfig, isGoogleAuthConfigured } from './firebase-config';

export type GoogleSignInResult =
  | { ok: true; idToken: string }
  | { ok: false; message: string };

const CANCELLED = 'Google sign-in was cancelled. You can try again at any time.';
const POPUP_BLOCKED =
  'Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.';
const DOMAIN_NOT_AUTHORIZED =
  'Google sign-in is not authorized for this domain in the Firebase console yet. Add it under Authentication → Settings → Authorized domains.';
const PROVIDER_NOT_ENABLED =
  'Google sign-in is not enabled for this Firebase project yet. Enable the Google provider in the Firebase console.';
const NETWORK_ERROR = 'Google sign-in could not reach the server. Check your connection and try again.';
const GENERIC_ERROR = 'Google sign-in did not complete. Please try again.';

function getClientAuth(): Auth | null {
  if (typeof window === 'undefined') return null;
  if (!isGoogleAuthConfigured()) return null;

  const app = getApps()[0] ?? initializeApp(firebaseConfig);

  return getAuth(app);
}

function messageForError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return CANCELLED;
    case 'auth/popup-blocked':
      return POPUP_BLOCKED;
    case 'auth/unauthorized-domain':
    case 'auth/invalid-api-key':
      return DOMAIN_NOT_AUTHORIZED;
    case 'auth/operation-not-allowed':
      return PROVIDER_NOT_ENABLED;
    case 'auth/network-request-failed':
      return NETWORK_ERROR;
    default:
      return GENERIC_ERROR;
  }
}

/** Opens Google's sign-in window and returns a fresh Firebase ID token. */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  let auth: Auth | null = null;

  try {
    auth = getClientAuth();
  } catch {
    return { ok: false, message: GENERIC_ERROR };
  }

  if (!auth) {
    return {
      ok: false,
      message: 'Google sign-in is not configured on this deployment.',
    };
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    const credential = await signInWithPopup(auth, provider);
    const idToken = await credential.user.getIdToken();

    return { ok: true, idToken };
  } catch (error) {
    return { ok: false, message: messageForError(error) };
  }
}
