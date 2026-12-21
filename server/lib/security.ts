import { createHash } from "node:crypto"
import { secureHeaders } from "hono/secure-headers"

/** Headers of every answer. The site never opens inside another one. */
export const securityHeaders = () =>
  secureHeaders({
    xFrameOptions: "DENY",
    referrerPolicy: "strict-origin-when-cross-origin",
    strictTransportSecurity: "max-age=31536000",
    // The images of the site may be used elsewhere, such as in the e-mails.
    crossOriginResourcePolicy: false,
    permissionsPolicy: { camera: [], microphone: [], geolocation: [], payment: [], usb: [] },
  })

/**
 * Only files of this site run in the pages. The inline scripts are allowed by hash instead of nonce
 * because the CDN keeps the public pages. Styles are inline in the animations.
 */
export function contentSecurityPolicy(inlineScripts: string[]) {
  const hashes = inlineScripts.map((script) => `'sha256-${createHash("sha256").update(script).digest("base64")}'`)
  return [
    "default-src 'self'",
    ["script-src 'self'", ...hashes].join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ")
}
