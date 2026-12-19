/* Public settings. Nothing secret goes in this file: it ships to every visitor.
 * The Gemini API key lives only in the Cloudflare Worker (wrangler secret put).
 *
 * proxyUrl: your deployed Worker, e.g. "https://cyber-pathway-proxy.<you>.workers.dev".
 * Leave it empty and the site runs fully in local scoring mode, which is
 * handy for development and still gives sensible results. */
window.CP = window.CP || {};
CP.CONFIG = {
  proxyUrl: "",
  requestTimeoutMs: 15000
};
