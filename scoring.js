/* Assessment analysis: AI via the proxy, with a deterministic local fallback.
 * Both paths return the same shape:
 * { source: "ai" | "local", fallbackReason?, summary, dimensions: {dim: 0-100},
 *   ranking: [{ role, match: 0-100, reason }] (all 7 roles, best first) }
 */
window.CP = window.CP || {};

(function () {
  const DIM_IDS = CP.DIMENSIONS.map(d => d.id);
  const dimShort = id => CP.DIMENSIONS.find(d => d.id === id).short.toLowerCase();

  function buildPayload(answers) {
    return CP.SCENARIOS.map(s => {
      const a = answers[s.id] || {};
      const choice = s.choices.find(c => c.id === a.choice);
      return {
        id: s.id,
        question: s.situation,
        choice: choice ? choice.text : "",
        written: (a.text || "").slice(0, 300)
      };
    });
  }

  /* ---------- Local deterministic scorer ---------- */

  function keywordHits(text) {
    const lower = (text || "").toLowerCase();
    const hits = {};
    for (const dim of DIM_IDS) {
      let n = 0;
      for (const kw of CP.KEYWORDS[dim]) if (lower.includes(kw)) n++;
      hits[dim] = Math.min(n * 0.5, 1.5); // cap so one long answer can't dominate
    }
    return hits;
  }

  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (const d of DIM_IDS) { dot += a[d] * b[d]; na += a[d] * a[d]; nb += b[d] * b[d]; }
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  function localAnalyze(answers) {
    const raw = Object.fromEntries(DIM_IDS.map(d => [d, 0.25])); // small floor avoids zero vectors
    const evidence = Object.fromEntries(DIM_IDS.map(d => [d, []]));

    for (const s of CP.SCENARIOS) {
      const a = answers[s.id];
      if (!a) continue;
      const choice = s.choices.find(c => c.id === a.choice);
      if (choice) {
        for (const [d, v] of Object.entries(choice.dims)) {
          raw[d] += v;
          if (v >= 2) evidence[d].push(s.title);
        }
      }
      const hits = keywordHits(a.text);
      for (const d of DIM_IDS) raw[d] += hits[d];
    }

    const max = Math.max(...DIM_IDS.map(d => raw[d]));
    const profile = Object.fromEntries(DIM_IDS.map(d => [d, raw[d] / max]));
    const dimensions = Object.fromEntries(DIM_IDS.map(d => [d, Math.round(profile[d] * 100)]));

    const ranking = CP.ROLE_ORDER.map(id => {
      const role = CP.ROLES[id];
      const cos = cosine(profile, role.weights);
      // Cosine of two positive vectors rarely drops below ~0.2, so stretch 0.2-1 onto 0-100.
      const match = Math.round(Math.max(0, Math.min(1, (cos - 0.2) / 0.8)) * 100);
      return { role: id, match, reason: explain(role, profile, evidence) };
    }).sort((a, b) => b.match - a.match);

    const topDims = DIM_IDS.slice().sort((a, b) => profile[b] - profile[a]).slice(0, 2);
    const [r1, r2, r3] = ranking;
    const name = r => CP.ROLES[r.role].name;
    let rest;
    if (r1.match - r3.match <= 12) rest = `with ${name(r2)} and ${name(r3)} close behind.`;
    else if (r1.match - r2.match <= 12) rest = `with ${name(r2)} close behind and ${name(r3)} a more distant third.`;
    else rest = `by a clear margin. ${name(r2)} and ${name(r3)} come next.`;
    const summary = `Your answers leaned most toward ${dimShort(topDims[0])} and ${dimShort(topDims[1])}. ` +
      `That points to ${name(r1)} first, ${rest}`;

    return { source: "local", summary, dimensions, ranking };
  }

  function explain(role, profile, evidence) {
    const contrib = DIM_IDS.map(d => ({ d, v: profile[d] * role.weights[d] })).sort((a, b) => b.v - a.v);
    const key = DIM_IDS.slice().sort((a, b) => role.weights[b] - role.weights[a])[0];
    const yourStrength = profile[key];

    if (yourStrength >= 0.7) {
      const examples = evidence[key].slice(0, 2);
      const where = examples.length ? ` It showed up in ${examples.map(t => `"${t}"`).join(" and ")}.` : "";
      const second = contrib.find(c => c.d !== key);
      return `This role runs on ${dimShort(key)}, and that was one of your strongest signals.${where}` +
        (second && profile[second.d] >= 0.5 ? ` Your interest in ${dimShort(second.d)} helps here too.` : "");
    }
    if (yourStrength >= 0.4) {
      return `This role leans heavily on ${dimShort(key)}. You showed some of that, but it wasn't your main pull.`;
    }
    return `This role is mostly about ${dimShort(key)}, which rarely came up in your answers.`;
  }

  /* ---------- AI path ---------- */

  function validateAi(data, local) {
    if (!data || typeof data !== "object" || !Array.isArray(data.ranking)) throw new Error("The AI's answer didn't look right");
    const seen = new Set();
    const ranking = [];
    for (const r of data.ranking) {
      if (!r || !CP.ROLES[r.role] || seen.has(r.role)) continue;
      const match = Number(r.match);
      if (!Number.isFinite(match)) continue;
      seen.add(r.role);
      ranking.push({
        role: r.role,
        match: Math.round(Math.max(0, Math.min(100, match))),
        reason: String(r.reason || "").slice(0, 500)
      });
    }
    if (ranking.length < 3) throw new Error("The AI's answer was incomplete");
    // Fill any role the model skipped with the local result so all 7 always show,
    // kept below the AI's lowest score so the two scales don't get mixed up.
    const floor = Math.min(...ranking.map(r => r.match));
    for (const lr of local.ranking) if (!seen.has(lr.role)) ranking.push({ ...lr, match: Math.max(0, Math.min(lr.match, floor - 1)) });
    ranking.sort((a, b) => b.match - a.match);

    const dimensions = {};
    for (const d of DIM_IDS) {
      const v = Number(data.dimensions && data.dimensions[d]);
      dimensions[d] = Number.isFinite(v) ? Math.round(Math.max(0, Math.min(100, v))) : local.dimensions[d];
    }
    return { source: "ai", summary: String(data.summary || local.summary).slice(0, 800), dimensions, ranking };
  }

  async function analyze(answers) {
    const local = localAnalyze(answers);
    const url = (CP.CONFIG.proxyUrl || "").replace(/\/$/, "");
    if (!url) return { ...local, fallbackReason: "No AI proxy is configured, so the built-in scoring rules were used." };

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), CP.CONFIG.requestTimeoutMs);
    try {
      const res = await fetch(url + "/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: buildPayload(answers) }),
        signal: ctrl.signal
      });
      if (res.status === 429) throw new Error("The AI is busy (rate limit reached)");
      if (!res.ok) throw new Error(`The AI service returned an error (${res.status})`);
      return validateAi(await res.json(), local);
    } catch (err) {
      const msg = err.name === "AbortError" ? "The AI took too long to answer" : (err.message || "The AI couldn't be reached");
      console.warn("AI analysis unavailable, using local scoring:", err);
      return { ...local, fallbackReason: `${msg}, so the built-in scoring rules were used instead.` };
    } finally {
      clearTimeout(timer);
    }
  }

  CP.Scoring = { analyze, localAnalyze, buildPayload };
})();
