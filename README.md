# Cyber Career Pathway

A free, honest career guide for anyone curious about a career in cyber security, especially students choosing what to study.

Students answer 8 everyday scenarios. The site ranks all seven major security roles against how they think, then lets them try a 2 to 3 minute hands-on activity for their top match. If they enjoyed it, they get a printable roadmap: portfolio projects, degree with majors, minors and electives, an optional master's/PhD track, and certifications in the order they should take them, with cost tiers. If they didn't enjoy it, the site moves them to their next match and explains how the work differs.

Everything runs as a static site on GitHub Pages. AI analysis is optional and goes through a small Cloudflare Worker so the API key is never in the browser.

> **About Gemini and under-18s.** Google's Gemini API terms (effective 23 March 2026) don't allow it in services directed at, or likely to be used by, people under 18. The site is written for a general audience. If you later aim it at schools, switch to a provider whose terms allow products used by minors, or set `proxyUrl` to empty to use the built-in scoring only.

## What a student goes through

1. Name and a "before you start" notice (not professional advice, privacy, AI use).
2. 8 untimed scenario questions. Match scores come straight from the answers.
3. A timed skill check: 6 questions (4 on the top role, 2 on the second), 20 or 30 seconds each, with an option to turn timers off.
4. A 2 to 3 minute activity for the top role, then "did you enjoy it?". No moves them to the next match.
5. A roadmap with their name on it, universities for their country (guessed from the time zone, changeable), prices in local currency, and links to every course and certification. Saving as PDF names the file after the student and role.

## How it fits together

```
GitHub Pages (static site) ──POST /analyze──▶ Cloudflare Worker ──secret key──▶ Gemini API
        │                                       • checks Origin (CORS)
        │ no proxy set / timeout / 429 / bad    • per-IP rate limit (5/min)
        ▼   answer from the AI                  • caps input, forces a JSON schema,
 Local scoring (same output shape)                and re-validates the model's answer
```

- **The AI ranks and explains.** It reads the student's choices and short written answers and returns dimension scores, a ranking of all 7 roles, and a reason for each.
- **The roadmap is hand-written, not generated.** Certifications, degrees and courses come from `js/roadmap-data.js`. That's deliberate: a model can invent certifications or recommend senior-only ones like CISSP to a 16-year-old, and this content needs to be right.
- **Local scoring** gives the same output shape using choice weights plus a simple keyword check on written answers. The site tells the student which mode produced their result.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html`, `css/`, `js/` | The website. Plain HTML, CSS and JavaScript, no build step. |
| `js/config.js` | The only setting you need to change: your Worker URL. No secrets. |
| `js/data.js` | Scenarios, the 5 thinking dimensions, and the 7 roles (descriptions, honest entry notes, unglamorous realities). |
| `js/roadmap-data.js` | Projects, degrees, master's/PhD areas and certifications per role. Review this yearly. |
| `js/skillcheck-data.js` | Timed skill-check questions, five per role. |
| `js/countries.js` | Per-country degree names, entry routes, universities, competitions and currency. |
| `js/sims.js` | The seven "try the role" activities. |
| `js/scoring.js` | AI call, response validation and the local fallback scorer. |
| `worker/` | Cloudflare Worker proxy for Gemini. Not published to Pages. |
| `.github/workflows/deploy.yml` | Deploys the site to GitHub Pages on every push to `main`. |

## Run it locally

Any static server works:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

With `proxyUrl` left empty in `js/config.js`, the site uses local scoring, so you can test every screen without an API key.

## Deploy the site to GitHub Pages

1. Create a new repository on GitHub (for example `cyber-pathway`) and push these files to the `main` branch.
2. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow runs on every push. Your site appears at `https://kshitij1905.github.io/<repo-name>/`.

All paths are relative, so the repo name doesn't matter.

## Turn on AI analysis (optional)

1. **Get a Gemini key.** Create one in Google AI Studio (aistudio.google.com). The free tier is enough for testing.
2. **Deploy the Worker** (needs Node.js and a free Cloudflare account):

   ```bash
   cd worker
   npm install
   npx wrangler login
   npx wrangler secret put GEMINI_API_KEY   # paste the key when asked; it is stored encrypted by Cloudflare
   npx wrangler deploy
   ```

   Wrangler prints a URL like `https://cyber-pathway-proxy.<your-subdomain>.workers.dev`.
3. **Point the site at it.** Put that URL in `js/config.js` as `proxyUrl`, commit and push.

Settings live in `worker/wrangler.toml`:

- `ALLOWED_ORIGINS` is already set to `https://kshitij1905.github.io`. For local testing against the real Worker, add `http://localhost:8000` (comma-separated), then remove it again.
- `MODEL` defaults to `gemini-3.8-flash`, with `gemini-3.5-flash-lite` as a fallback when the main model is busy. Both were listed on Google's model page in December 2026. If Google retires them, change the names here; nothing else needs to change.
- The rate limit is 30 analyses per IP per minute, because a whole classroom usually shares one school IP. Cloudflare only allows a period of 10 or 60 seconds.

For local Worker development, copy `worker/.dev.vars.example` to `worker/.dev.vars` and run `npm run dev`. `.dev.vars` is git-ignored.

## Security notes

- No API key ever goes in the site's files. The deploy workflow also fails if it spots something that looks like a Google or OpenAI key in the published files.
- The Worker only accepts requests from your Pages origin, limits body size, strips control characters, caps each answer at 300 characters, and tells the model to treat student text as data, not instructions.
- The model's JSON is validated twice (in the Worker and in the browser), and everything is rendered with `textContent`, so nothing the AI or a student writes can inject HTML.
- Origin checks stop other websites from using your Worker through a browser. They don't stop someone calling it from a script, which is why the per-IP rate limit is there too. If you ever see abuse, lower the limit or add Cloudflare Turnstile.
- Student answers are saved only in their own browser (`localStorage`). "Start over" clears them.

## Keeping the content honest

Certification prices, versions and free programmes change. Things that changed in 2026 alone:

- ISC2 ended the free "One Million Certified in Cybersecurity" programme for the CC exam.
- CompTIA launched Security+ SY0-801 in November 2026; SY0-701 retires in June 2027.

The site uses cost tiers (Free, $, $$, $$$) rather than exact prices for this reason. Re-check `js/roadmap-data.js` at least once a year.
