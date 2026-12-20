/* Public settings. Nothing secret goes in this file: it ships to every visitor.
 * Any AI key lives only in the Cloudflare Worker (wrangler secret put).
 *
 * proxyUrl: your deployed Worker, e.g. "https://cyber-pathway-proxy.<you>.workers.dev".
 *   Leave it empty to run with the built-in scoring only. Then no student data
 *   leaves the browser at all.
 * aiProviderName: shown to students in the AI notice, e.g. "Claude by Anthropic".
 *
 * Note: Google's Gemini API terms (effective 23 March 2026) don't allow use in
 * services directed at or likely to be used by under-18s. The site is aimed at
 * a general audience; revisit the provider before targeting schools. */
window.CP = window.CP || {};
CP.CONFIG = {
  proxyUrl: "https://cyber-pathway-proxy.kshitij1905.workers.dev",
  aiProviderName: "Google Gemini",
  requestTimeoutMs: 25000
};
