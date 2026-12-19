/* Public settings. Nothing secret goes in this file: it ships to every visitor.
 * Any AI key lives only in the Cloudflare Worker (wrangler secret put).
 *
 * proxyUrl: your deployed Worker, e.g. "https://cyber-pathway-proxy.<you>.workers.dev".
 *   Leave it empty to run with the built-in scoring only. Then no student data
 *   leaves the browser at all.
 * aiProviderName: shown to students in the AI notice, e.g. "Claude by Anthropic".
 *
 * Note: Google's Gemini API terms (effective 23 March 2026) don't allow use in
 * services directed at or likely to be used by under-18s, so AI is off by
 * default until a provider that permits it is set up. */
window.CP = window.CP || {};
CP.CONFIG = {
  proxyUrl: "",
  aiProviderName: "",
  requestTimeoutMs: 25000
};
