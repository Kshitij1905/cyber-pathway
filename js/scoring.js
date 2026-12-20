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
      hits[dim] = Math.min(n * 0.5, 1); // a written answer can add up to half a choice's worth
    }
    return hits;
  }

  /* Scores come only from what the student actually picked and wrote.
   * Each dimension's score is its share of all the points the student gave.
   * A role's match is how much of that share lands on what the role needs,
   * so a role nobody's answers point to really does score near zero. */
  function localAnalyze(answers) {
    const raw = Object.fromEntries(DIM_IDS.map(d => [d, 0]));
    const picks = Object.fromEntries(DIM_IDS.map(d => [d, []])); // scenario titles where the choice was mainly this dimension
    let answered = 0;

    for (const s of CP.SCENARIOS) {
      const a = answers[s.id];
      if (!a) continue;
      const choice = s.choices.find(c => c.id === a.choice);
      if (choice) {
        answered++;
        for (const [d, v] of Object.entries(choice.dims)) {
          raw[d] += v;
          if (v >= 2) picks[d].push(s.title);
        }
      }
      const hits = keywordHits(a.text);
      for (const d of DIM_IDS) raw[d] += hits[d];
    }

    const total = DIM_IDS.reduce((t, d) => t + raw[d], 0) || 1;
    const share = Object.fromEntries(DIM_IDS.map(d => [d, raw[d] / total]));
    const dimensions = Object.fromEntries(DIM_IDS.map(d => [d, Math.round(share[d] * 100)]));

    const ranking = CP.ROLE_ORDER.map(id => {
      const role = CP.ROLES[id];
      const maxW = Math.max(...DIM_IDS.map(d => role.weights[d]));
      const fit = DIM_IDS.reduce((t, d) => t + share[d] * (role.weights[d] / maxW), 0);
      // Raise it to 1.5 so that "a bit of everything" doesn't look like a decent match.
      const match = Math.round(Math.pow(fit, 1.5) * 100);
      return { role: id, match };
    }).sort((a, b) => b.match - a.match || CP.ROLE_ORDER.indexOf(a.role) - CP.ROLE_ORDER.indexOf(b.role));

    ranking.forEach((r, i) => { r.reason = explain(CP.ROLES[r.role], share, picks, answered, i, r.match); });

    const ordered = DIM_IDS.slice().sort((a, b) => share[b] - share[a]);
    const [d1, d2] = ordered;
    const lead = share[d2] >= 0.2
      ? `Your answers split mainly between ${dimShort(d1)} (${dimensions[d1]}%) and ${dimShort(d2)} (${dimensions[d2]}%).`
      : `Your answers pointed clearly toward ${dimShort(d1)} (${dimensions[d1]}% of everything you picked).`;
    const [r1, r2, r3] = ranking;
    const name = r => CP.ROLES[r.role].name;
    let rest;
    if (r1.match - r2.match <= 5) rest = `${name(r1)} and ${name(r2)} are almost tied, so try both if you can.`;
    else if (r1.match - r2.match < 15) rest = `${name(r1)} fits best, with ${name(r2)} close behind.`;
    else rest = `${name(r1)} is the clear fit. Next is ${name(r2)} at ${r2.match}%.`;
    if (r1.match < 40) rest += " None of the roles is a strong match yet, which usually means your interests are spread out. The skill check and activity will help narrow it down.";

    return { source: "local", summary: `${lead} ${rest}`, dimensions, ranking };
  }

  function explain(role, share, picks, answered, rank, match) {
    const byWeight = DIM_IDS.slice().sort((a, b) => role.weights[b] - role.weights[a]);
    const key = byWeight[0], second = byWeight[1];
    // Which of the student's answers actually earned this role its score?
    const driver = DIM_IDS.slice().sort((a, b) => share[b] * role.weights[b] - share[a] * role.weights[a])[0];
    const studentTop = DIM_IDS.slice().sort((a, b) => share[b] - share[a])[0];
    const count = d => picks[d].length;
    const of = n => `${n} of your ${answered} choices`;
    const examples = picks[key].slice(0, 2).map(t => `"${t}"`).join(" and ");

    if (match >= 60) {
      if (driver === key) {
        return `${count(key) ? of(count(key)) : "Your written answers"} showed ${dimShort(key)}, which is the core of this role${examples ? ` (for example ${examples})` : ""}.` +
          (count(second) ? ` ${count(second)} also showed ${dimShort(second)}, which it uses too.` : "");
      }
      return `This role leans a lot on ${dimShort(driver)}, which ${count(driver) ? of(count(driver)) + " showed" : "your written answers showed"}. ` +
        `Its core skill is ${dimShort(key)}, though, which ${count(key) ? `came up in ${count(key)}` : "didn't come up in your choices"}.`;
    }
    if (match >= 25) {
      if (studentTop === key) {
        return `A good but not complete fit. This role is built on ${dimShort(key)}, your strongest area (${of(count(key))}). It also leans on ${dimShort(second)}, which showed up in ${count(second)} of your choices.`;
      }
      return `A partial fit. This role is built on ${dimShort(key)}, and ${count(key) ? of(count(key)) + " showed that" : "none of your choices showed that"}, ` +
        `but more of your answers pointed to ${dimShort(studentTop)}.`;
    }
    return count(key)
      ? `A weak fit. This role is mostly ${dimShort(key)}, and only ${of(count(key))} pointed there.`
      : `Not a fit based on your answers. This role is mostly ${dimShort(key)}, and none of your choices pointed there.`;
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
    // The page shows dimensions as shares that add up to 100%. Older Worker
    // prompts returned independent 0-100 strengths, so rescale either way.
    const sum = DIM_IDS.reduce((t, d) => t + dimensions[d], 0);
    if (sum > 0) {
      for (const d of DIM_IDS) dimensions[d] = Math.round((dimensions[d] / sum) * 100);
    } else {
      Object.assign(dimensions, local.dimensions);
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
      const msg = err.name === "AbortError" ? "The AI took too long to answer"
        : err.name === "TypeError" ? "The AI service couldn't be reached"
        : (err.message || "The AI service couldn't be reached");
      console.warn("AI analysis unavailable, using local scoring:", err);
      return { ...local, fallbackReason: `${msg}, so the built-in scoring rules were used instead.` };
    } finally {
      clearTimeout(timer);
    }
  }

  CP.Scoring = { analyze, localAnalyze, buildPayload };
})();
