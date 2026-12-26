/// <reference types="vite/client" />

/**
 * True only in local dev server (`npm run dev`), where Vite exposes
 * local disk persistence endpoints (`/api/fakemons`, `/api/upload-image`).
 * False in production builds hosted on GitHub Pages (strict read-only mode).
 */
export const CAN_EDIT: boolean = import.meta.env.DEV;

/**
 * Resolves a local public asset path (e.g. `/images/foo.png`, `/pokepedia/bar.png`)
 * relative to Vite's `BASE_URL` so it works cleanly both locally and on GitHub Pages
 * sub-paths (`https://<user>.github.io/<repo>/`).
 */
export function assetUrl(src: string | null | undefined): string {
  if (!src) return '';
  if (/^(?:data:|https?:|blob:)/i.test(src)) {
    return src;
  }
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedSrc = src.startsWith('/') ? src.slice(1) : src;
  return `${normalizedBase}${normalizedSrc}`;
}
