/**
 * Firebase web configuration.
 *
 * These values are public by design (they ship in every Firebase web app), but
 * they are kept in environment variables so a fork can point at its own project.
 * `NEXT_PUBLIC_*` values are inlined at build time.
 */

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '',
} as const;

/** True when enough of the config exists to start a Google sign-in. */
export function isGoogleAuthConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.appId);
}

/**
 * The Firebase project whose ID tokens this server accepts. A server-only
 * override is supported so the trusted project never depends on a public value.
 */
export function getFirebaseProjectId(): string {
  return (process.env.FIREBASE_PROJECT_ID ?? firebaseConfig.projectId).trim();
}

/**
 * Optional comma-separated allow-list of Google accounts. Empty means any
 * verified Google account may sign in.
 */
export function getAllowedGoogleEmails(): string[] {
  return (process.env.GOOGLE_ALLOWED_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.length > 0 && email.includes('@'));
}
