/**
 * Shared API payload types.
 *
 * This module contains types only, so it is safe to import from client
 * components without pulling any server code into the browser bundle.
 */

export interface ReelPreview {
  shortcode: string;
  canonicalUrl: string;
  /** Official Instagram embed URL, derived server-side from the oEmbed payload. */
  embedUrl: string;
  providerName: string;
  embedType: 'rich' | 'video';
  width: number | null;
}

export type DownloadOffer =
  | {
      available: true;
      downloadUrl: string;
      expiresAt: number;
      sizeBytes: number | null;
      /** True when this deployment serves a bundled sample clip for demos. */
      demo: boolean;
    }
  | { available: false; reason: 'not-authorized' | 'disabled' };

export interface PreviewSuccess {
  ok: true;
  reel: ReelPreview;
  download: DownloadOffer;
}

export interface ApiFailure {
  ok: false;
  error: {
    code: string;
    message: string;
    retryAfterSeconds?: number;
  };
}

export type PreviewResponse = PreviewSuccess | ApiFailure;

export const DOWNLOAD_UNAVAILABLE_MESSAGE =
  'Preview is available, but a downloadable video file could not be provided. Only download media you own or have permission to save.';
