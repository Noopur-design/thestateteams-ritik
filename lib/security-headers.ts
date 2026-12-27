/** What browsers may do with our answers. next.config.ts puts these on everything, proxy.ts a stricter policy on the panel. */
const isDevelopment = process.env.NODE_ENV === "development";

/** Files from the panel, once they are in the storage of the hosting */
const FILES = "https://*.public.blob.vercel-storage.com";

/**
 * Pages of the site are the same for every visitor and wait in a cache, so their scripts cannot carry a secret of one request. The
 * panel is made for each request: only scripts with its nonce run there, and those that they load.
 */
export const contentPolicy = (nonce?: string) =>
  [
    "default-src 'self'",
    // React needs eval in development, to show where an error comes from
    `script-src 'self' ${nonce ? `'nonce-${nonce}' 'strict-dynamic'` : "'unsafe-inline'"}${isDevelopment ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${FILES} https://i.ytimg.com`,
    `media-src 'self' blob: ${FILES}`,
    // The panel sends files straight to the storage
    `connect-src 'self'${nonce ? ` blob: ${FILES} https://vercel.com/api/blob/` : ""}`,
    "frame-src 'self' https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // The panel shows the site in a frame, nobody else may
    "frame-ancestors 'self'",
  ].join("; ");

export const securityHeaders = {
  "Content-Security-Policy": contentPolicy(),
  "Strict-Transport-Security": "max-age=63072000",
  "X-Content-Type-Options": "nosniff",
  // The same as frame-ancestors, for old browsers
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};
