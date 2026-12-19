/* App flow and state. State is saved to localStorage so a student can close
 * the tab and pick up where they left off. Nothing here is sent anywhere
 * except the scenario answers, and only when an AI proxy is configured. */
(function () {
  const h = CP.h;
  const KEY = "cyberPathway.v2";
  const main = document.getElementById("main");

  const STEPS = [
    { label: "Questions" },
    { label: "Your matches" },
    { label: "Skill check" },
    { label: "Try the role" },
    { label: "Fit check" },
    { label: "Roadmap" }
  ];
  const STEP_OF = { welcome: -1, assess: 0, analyzing: 0, results: 1, skillIntro: 2, skill: 2, skillResult: 2, sim: 3, picker: 3, fit: 4, roadmap: 5 };

  const fresh = () => ({
    view: "welcome", name: "", country: CP.detectCountry(), countryChosen: false,
    q: 0, answers: {}, analysis: null,
    skill: null, timersOff: false,
    tried: [], simRole: null, simResults: {}, chosen: null, advanced: false
  });
  let state = load();
  let tick = null; // the skill-check timer, cleared on every render
  let cleanups = []; // listeners a view adds to document, removed on every render

  function load() {
    try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); }
    catch { return fresh(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: carry on without saving */ } }
  function go(patch) { Object.assign(state, patch); save(); render(); }
  const who = () => state.name || "you";

  /* ---------- Shell ---------- */
  function stepIndicator() {
    const cur = STEP_OF[state.view] ?? -1;
    const el = document.getElementById("steps");
    el.hidden = cur < 0;
    el.replaceChildren(...STEPS.map((s, i) => h("li", {
      class: i < cur ? "done" : i === cur ? "current" : "",
      "aria-current": i === cur ? "step" : null
    }, h("span", { class: "step-num", "aria-hidden": "true", text: i < cur ? "✓" : String(i + 1) }),
      h("span", { class: "step-label", text: s.label }),
      i < cur ? h("span", { class: "sr-only", text: " (done)" }) : null)));
  }

  function render() {
    if (tick) { clearInterval(tick); tick = null; }
    cleanups.forEach(f => f()); cleanups = [];
    stepIndicator();
    main.replaceChildren();
    const views = { welcome, assess, analyzing, results, skillIntro, skill, skillResult, sim, picker, fit, roadmap };
    (views[state.view] || welcome)();
    focusHeading();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function focusHeading() {
    const heading = main.querySelector("h1, h2");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }

  const aiOn = () => !!(CP.CONFIG.proxyUrl || "").trim();

  /* ---------- Welcome ---------- */
  function welcome() {
    const resuming = Object.keys(state.answers).length > 0;
    const nameInput = h("input", { id: "name", class: "input", type: "text", maxlength: 40, autocomplete: "given-name", value: state.name || "", "aria-describedby": "name-help" });
    const agree = h("input", { id: "agree", type: "checkbox" });
    const msg = h("p", { class: "form-msg", role: "alert" });

    const form = h("form", { class: "card hero", novalidate: true, onsubmit: e => {
      e.preventDefault();
      const name = cleanName(nameInput.value);
      if (!name) { msg.textContent = "Add your first name or a nickname so we can personalise your roadmap."; nameInput.focus(); return; }
      if (!agree.checked) { msg.textContent = "Please tick the box to show you've read the notes above."; agree.focus(); return; }
      go({ name, view: "assess" });
    } },
      h("h1", { text: "Find where you'd actually fit in cyber security" }),
      h("p", { class: "lead", text: "Answer 8 short, real-life questions. We'll show which security roles match how you think, test your instincts with a quick timed skill check, and let you try a 2 to 3 minute taste of the job. If it clicks, you get a study and career roadmap with your name on it." }),
      h("ul", { class: "points" },
        h("li", { text: "About 15 minutes in total. No sign-up or email." }),
        h("li", { text: "No hype. We'll tell you the boring parts of each job too, and which ones you can't get straight out of school." })),

      h("section", { class: "notice", "aria-labelledby": "notice-h" },
        h("h2", { id: "notice-h", class: "notice-title", text: "Before you start" }),
        h("ul", null,
          h("li", null, h("strong", { text: "This is not professional career advice. " }), "We're not licensed career counsellors. This is a free guide to help you explore. Talk through big decisions with a parent or guardian, your school's careers adviser, or a teacher."),
          h("li", null, h("strong", { text: "Built for high school students. " }), "If you're under 13, please use it with a parent, guardian or teacher."),
          h("li", null, h("strong", { text: "Your privacy. " }), "Your name and answers are saved only in this browser, and \"Start over\" deletes them. Don't type personal details like your full name, school, address or phone number into any answer."),
          aiOn()
            ? h("li", null, h("strong", { text: "AI is used. " }), `Your scenario answers (never your name) are sent to an AI service${CP.CONFIG.aiProviderName ? ` (${CP.CONFIG.aiProviderName})` : ""} through our server to analyse them. You're talking to a computer program, not a person, and it can get things wrong.`)
            : h("li", null, h("strong", { text: "No AI. " }), "Your answers are scored by fixed rules inside your browser. Nothing is sent to any server."),
          h("li", null, h("strong", { text: "No guarantees. " }), "Nobody can promise you a job, a university place or a salary. Course names, prices and entry rules change, so always check official websites."))),

      h("label", { for: "name", class: "q-label", text: "What should we call you?" }),
      h("p", { id: "name-help", class: "small muted", text: "First name or nickname. It's used on your results and roadmap, and stays on this device." }),
      nameInput,
      h("label", { class: "check" }, agree, h("span", { text: "I've read the notes above." })),
      msg,
      h("div", { class: "actions" },
        h("button", { class: "btn btn-primary", type: "submit", text: resuming ? "Continue" : "Start" }),
        resuming ? h("button", { class: "btn", type: "button", text: "Start over", onclick: reset }) : null)
    );
    main.append(form);
  }

  function cleanName(v) {
    return (v || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
  }

  /* ---------- Assessment ---------- */
  function assess() {
    const i = Math.min(state.q, CP.SCENARIOS.length - 1);
    const s = CP.SCENARIOS[i];
    const a = state.answers[s.id] || {};
    const textId = `open-${s.id}`;
    const msg = h("p", { class: "form-msg", role: "alert" });

    const form = h("form", { class: "card", novalidate: true, onsubmit: e => {
      e.preventDefault();
      const choice = form.querySelector(`input[name="${s.id}"]:checked`);
      if (!choice) { msg.textContent = "Pick the option that's closest to you."; form.querySelector("input").focus(); return; }
      const text = s.openPrompt ? form.querySelector(`#${textId}`).value.trim().slice(0, 280) : "";
      state.answers[s.id] = { choice: choice.value, text };
      if (i < CP.SCENARIOS.length - 1) go({ q: i + 1 });
      else runAnalysis();
    } });

    form.append(
      h("p", { class: "eyebrow", text: `Question ${i + 1} of ${CP.SCENARIOS.length}` }),
      h("div", { class: "progress", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": CP.SCENARIOS.length, "aria-valuenow": i, "aria-label": "Questions answered" },
        h("span", { style: `width:${(i / CP.SCENARIOS.length) * 100}%` })),
      h("h2", { text: s.title }),
      i === 0 ? h("p", { class: "muted", text: `No right or wrong answers here, ${who()}. Pick what you'd honestly do, not what sounds impressive. Take your time: this part isn't timed.` }) : null,
      h("fieldset", { class: "q" },
        h("legend", { text: s.situation }),
        s.choices.map(c => h("label", { class: "opt" },
          h("input", { type: "radio", name: s.id, value: c.id, checked: a.choice === c.id }),
          h("span", { text: c.text })))),
      s.openPrompt ? h("div", { class: "open" },
        h("label", { for: textId, class: "q-label" }, s.openPrompt, h("span", { class: "muted", text: " (optional, but it helps)" })),
        h("textarea", { id: textId, class: "input", rows: 3, maxlength: 280, placeholder: "A sentence or two in your own words. No personal details." })) : null,
      msg,
      h("div", { class: "actions" },
        i > 0 ? h("button", { class: "btn", type: "button", text: "Back", onclick: () => go({ q: i - 1 }) }) : null,
        h("button", { class: "btn btn-primary", type: "submit", text: i < CP.SCENARIOS.length - 1 ? "Next" : "See my matches" }))
    );
    if (s.openPrompt && a.text) form.querySelector(`#${textId}`).value = a.text;
    main.append(form);
  }

  async function runAnalysis() {
    go({ view: "analyzing" });
    const analysis = await CP.Scoring.analyze(state.answers);
    go({ view: "results", analysis, skill: null, tried: [], simResults: {}, chosen: null });
  }

  function analyzing() {
    main.append(h("section", { class: "card center", "aria-busy": "true" },
      h("h2", { text: `Working out your matches, ${who()}…` }),
      h("div", { class: "spinner", "aria-hidden": "true" }),
      h("p", { class: "muted", text: aiOn()
        ? "The AI is reading your answers. This can take up to 20 seconds. If it takes longer, we'll switch to our built-in scoring automatically."
        : "Just a moment." })));
  }

  /* ---------- Results ---------- */
  function results() {
    const an = state.analysis;
    if (!an) return go({ view: "assess" });
    const top = an.ranking[0];

    main.append(
      h("section", { class: "card" },
        h("p", { class: "eyebrow", text: "Your matches" }),
        h("h2", { text: `${state.name ? state.name + ", your" : "Your"} best match: ${CP.ROLES[top.role].name}` }),
        h("p", { class: "lead", text: an.summary }),
        sourceNote(an),
        h("h3", { text: "Where your answers pointed" }),
        h("p", { class: "muted", text: "The share of your answers that showed each way of thinking. They add up to 100%. These are instincts, not skills." }),
        h("ul", { class: "dims" }, CP.DIMENSIONS.map(d => h("li", null,
          h("div", { class: "dim-top" }, h("span", { text: d.label }), h("strong", { text: `${an.dimensions[d.id]}%` })),
          h("div", { class: "bar", role: "img", "aria-label": `${d.label}: ${an.dimensions[d.id]} percent of your answers` }, h("span", { style: `width:${an.dimensions[d.id]}%` })))))
      ),
      h("section", { class: "card" },
        h("h3", { text: "All seven roles, ranked" }),
        h("p", { class: "muted", text: "Match scores come only from your answers. A low score means your answers didn't point there, not that you couldn't do the job." }),
        h("ol", { class: "ranking" }, an.ranking.map((r, i) => {
          const role = CP.ROLES[r.role];
          return h("li", { class: "rank" + (i === 0 ? " rank-top" : "") },
            h("div", { class: "rank-head" },
              h("span", { class: "rank-name", text: role.name }),
              h("span", { class: "rank-pct", text: `${r.match}% match` })),
            h("div", { class: "bar", "aria-hidden": "true" }, h("span", { style: `width:${r.match}%` })),
            h("p", { class: "rank-oneliner", text: role.oneLiner }),
            h("p", { class: "rank-why" }, h("strong", { text: "Why: " }), r.reason));
        })),
        h("div", { class: "actions" },
          h("button", { class: "btn btn-primary", type: "button", text: "Next: quick skill check", onclick: () => go({ view: "skillIntro" }) }),
          h("button", { class: "btn", type: "button", text: "Change my answers", onclick: () => go({ view: "assess", q: 0 }) }))
      )
    );
  }

  function sourceNote(an) {
    if (an.source === "ai") return h("p", { class: "note" },
      h("strong", { text: "Analysed by AI. " }),
      `An AI model${CP.CONFIG.aiProviderName ? ` (${CP.CONFIG.aiProviderName})` : ""} read your choices and written answers. It's a computer program, not a counsellor, and it can get things wrong, so treat this as a starting point.`);
    return h("p", { class: "note" },
      h("strong", { text: "Built-in scoring. " }),
      (an.fallbackReason && aiOn() ? an.fallbackReason + " " : ""),
      "Every choice you made counts towards one or two ways of thinking, and a few words in what you wrote add a little extra. The same answers always give the same result.");
  }

  /* ---------- Skill check (timed) ---------- */
  function buildSkill() {
    const [r1, r2] = state.analysis.ranking.map(r => r.role);
    const seed = Date.now() % 100000;
    const pick = (role, n, s) => CP.shuffle(CP.SKILL_QUESTIONS[role].map((_, i) => i), s).slice(0, n)
      .map((qi, k) => ({ role, qi, order: CP.shuffle([0, 1, 2, 3], s + qi * 7 + k) }));
    const qs = [...pick(r1, 4, seed), ...pick(r2, 2, seed + 13)];
    return { roles: [r1, r2], qs: CP.shuffle(qs, seed + 29), idx: 0, results: [] };
  }

  function skillIntro() {
    const [r1, r2] = state.analysis.ranking.map(r => CP.ROLES[r.role].name);
    const timersOff = h("input", { type: "checkbox", id: "timers-off", checked: state.timersOff });
    main.append(h("section", { class: "card" },
      h("p", { class: "eyebrow", text: "Skill check" }),
      h("h2", { text: `Let's see how your instincts hold up, ${who()}` }),
      h("p", { class: "lead", text: `6 quick questions based on what ${r1} and ${r2} people deal with. Each one has a timer: 20 seconds for quick calls, 30 seconds for ones that need more reading.` }),
      h("ul", { class: "points" },
        h("li", { text: "You don't need any security knowledge. These test how you think, not what you've memorised." }),
        h("li", { text: "If the timer runs out, we move on. That's fine: real security work often means deciding without all the time you'd like." }),
        h("li", { text: "You can answer with the mouse, or press 1 to 4 on your keyboard." })),
      h("label", { class: "check" }, timersOff,
        h("span", { text: "Turn off the timers. Choose this if you use a screen reader, read more slowly, or just want to practise without pressure." })),
      h("div", { class: "actions" },
        h("button", { class: "btn btn-primary", type: "button", text: "Start the skill check", onclick: () => go({ view: "skill", skill: buildSkill(), timersOff: timersOff.checked }) }),
        h("button", { class: "btn", type: "button", text: "Skip it", onclick: () => startSim(state.analysis.ranking[0].role) }))
    ));
  }

  function skill() {
    const sk = state.skill;
    if (!sk) return go({ view: "skillIntro" });
    if (sk.idx >= sk.qs.length) return go({ view: "skillResult" });
    const item = sk.qs[sk.idx];
    const q = CP.SKILL_QUESTIONS[item.role][item.qi];
    const started = Date.now();
    let done = false;

    function answer(origIdx) {
      if (done) return;
      done = true;
      if (tick) { clearInterval(tick); tick = null; }
      document.removeEventListener("keydown", onKey);
      sk.results.push({ role: item.role, qi: item.qi, chosen: origIdx, correct: origIdx === q.answer, timedOut: origIdx === null, ms: Date.now() - started });
      sk.idx++;
      go({ skill: sk, view: sk.idx >= sk.qs.length ? "skillResult" : "skill" });
    }
    function onKey(e) {
      if (e.target.closest && e.target.closest("input, textarea, select")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 4) { e.preventDefault(); answer(item.order[n - 1]); }
    }
    document.addEventListener("keydown", onKey);
    cleanups.push(() => document.removeEventListener("keydown", onKey));

    const timeLeft = h("span", { class: "timer-num" });
    const bar = h("span", {});
    const timerEl = state.timersOff ? null : h("div", { class: "timer", "aria-hidden": "true" }, h("div", { class: "timer-bar" }, bar), timeLeft);

    main.append(h("section", { class: "card" },
      h("div", { class: "skill-top" },
        h("p", { class: "eyebrow", text: `Skill check · question ${sk.idx + 1} of ${sk.qs.length}` }),
        state.timersOff ? null : h("p", { class: "small muted", text: `${q.time} seconds` })),
      timerEl,
      h("h2", { class: "skill-q", text: q.q }),
      h("ol", { class: "skill-opts" }, item.order.map((oi, k) =>
        h("li", null, h("button", { type: "button", class: "skill-opt", onclick: () => answer(oi) },
          h("span", { class: "key", "aria-hidden": "true", text: String(k + 1) }),
          h("span", { text: q.options[oi] })))))
    ));

    if (!state.timersOff) {
      const total = q.time * 1000;
      const update = () => {
        const left = Math.max(0, total - (Date.now() - started));
        const secs = Math.ceil(left / 1000);
        timeLeft.textContent = `${secs}s`;
        bar.style.width = `${(left / total) * 100}%`;
        timerEl.classList.toggle("low", secs <= 5);
        if (secs === 10 || secs === 5) CP.announce(`${secs} seconds left`);
        if (left <= 0) { CP.announce("Time's up"); answer(null); }
      };
      update();
      tick = setInterval(update, 250);
      CP.announce(`Question ${sk.idx + 1}. You have ${q.time} seconds.`);
    }
  }

  function skillResult() {
    const sk = state.skill;
    if (!sk) return go({ view: "skillIntro" });
    const byRole = sk.roles.map(role => {
      const rs = sk.results.filter(r => r.role === role);
      return { role, correct: rs.filter(r => r.correct).length, total: rs.length, timeouts: rs.filter(r => r.timedOut).length };
    });
    const total = sk.results.length, correct = sk.results.filter(r => r.correct).length;
    const avg = Math.round(sk.results.filter(r => !r.timedOut).reduce((t, r) => t + r.ms, 0) / Math.max(1, sk.results.filter(r => !r.timedOut).length) / 1000);
    const [a, b] = byRole;
    let insight = "";
    if (b.total && b.correct / b.total > a.correct / Math.max(1, a.total) + 0.25) {
      insight = `Interesting: you did better on the ${CP.ROLES[b.role].name} questions than on your top match. Keep that in mind if the activity doesn't click.`;
    }

    main.append(
      h("section", { class: "card" },
        h("p", { class: "eyebrow", text: "Skill check results" }),
        h("h2", { text: `${correct} out of ${total}, ${who()}` }),
        h("ul", { class: "skill-summary" }, byRole.map(r => h("li", null,
          h("strong", { text: CP.ROLES[r.role].name }), `: ${r.correct} of ${r.total} correct` + (r.timeouts ? `, ${r.timeouts} ran out of time` : "")))),
        !state.timersOff && Number.isFinite(avg) && avg > 0 ? h("p", { class: "muted", text: `You took about ${avg} seconds per answer.` }) : null,
        insight ? h("p", { class: "note", text: insight }) : null,
        h("p", { class: "muted", text: "This is a short check of instincts, not an exam. Use the explanations below to see how security people think about each one." }),
        h("ol", { class: "review" }, sk.results.map(r => {
          const q = CP.SKILL_QUESTIONS[r.role][r.qi];
          return h("li", { class: r.correct ? "ok" : "miss" },
            h("p", { class: "review-q", text: q.q }),
            h("p", null, h("strong", { text: r.timedOut ? "Time ran out. " : r.correct ? "Correct. " : `You chose: ${q.options[r.chosen]}. ` }),
              r.correct ? "" : `Best answer: ${q.options[q.answer]}.`),
            h("p", { class: "small", text: q.why }));
        })),
        h("div", { class: "actions" },
          h("button", { class: "btn btn-primary", type: "button", text: `Now try a day as a ${CP.ROLES[state.analysis.ranking[0].role].name}`, onclick: () => startSim(state.analysis.ranking[0].role) }))
      ));
  }

  /* ---------- Simulation ---------- */
  function startSim(role) {
    const tried = state.tried.includes(role) ? state.tried : [...state.tried, role];
    go({ view: "sim", simRole: role, tried });
  }

  function sim() {
    const role = CP.ROLES[state.simRole];
    const meta = CP.SIM_META[role.sim];
    const area = h("div", { class: "sim" });
    main.append(
      h("section", { class: "card" },
        h("div", { class: "sim-head" },
          h("p", { class: "eyebrow", text: `Try the role · about ${meta.minutes} minutes` }),
          h("button", { class: "link-btn", type: "button", text: "Leave this activity and pick another role", onclick: () => go({ view: "picker" }) })),
        h("h2", { text: `${role.name}: ${meta.title}` }),
        h("p", { class: "muted", text: role.dayToDay }),
        area)
    );
    CP.SIMS[role.sim](area, result => {
      state.simResults[state.simRole] = result;
      go({ view: "fit" });
    });
  }

  /* ---------- Fit check ---------- */
  function fit() {
    const roleId = state.simRole;
    const role = CP.ROLES[roleId];
    const r = state.simResults[roleId];
    if (!r) return go({ view: "sim" });

    main.append(
      h("section", { class: "card" },
        h("p", { class: "eyebrow", text: "How it went" }),
        h("h2", { text: `${role.name}: ${r.score}/100` }),
        h("p", { class: "muted", text: "This is a quick taste, not a test of ability. What matters more is whether you enjoyed the kind of thinking it asked for." }),
        h("ul", { class: "feedback" }, r.feedback.map(f => h("li", { class: f.ok ? "ok" : "miss" },
          h("span", { class: "fb-icon", "aria-hidden": "true", text: f.ok ? "✓" : "!" }),
          h("span", { class: "sr-only", text: f.ok ? "Done well: " : "To learn: " }),
          h("span", { text: f.text })))),
        h("h3", { text: "How you approached it" }),
        h("ul", { class: "approach" }, r.approach.map(t => h("li", { text: t })))
      ),
      h("section", { class: "card fitcheck" },
        h("h2", { text: `Did you actually enjoy doing this, ${who()}?` }),
        h("p", { text: "Be honest. Getting things wrong is fine. The question is whether you'd want to do more of this kind of work." }),
        h("div", { class: "actions" },
          h("button", { class: "btn btn-primary", type: "button", text: "Yes, I liked it", onclick: () => go({ view: "roadmap", chosen: roleId }) }),
          h("button", { class: "btn", type: "button", text: "Not sure", onclick: pivot }),
          h("button", { class: "btn", type: "button", text: "No, not really", onclick: pivot })),
        pivotPreview(roleId)
      )
    );
  }

  function nextRole() {
    return state.analysis.ranking.slice(0, 3).map(r => r.role).find(id => !state.tried.includes(id)) || null;
  }

  function pivotPreview(currentId) {
    const next = nextRole();
    if (!next) return null;
    const a = CP.ROLES[currentId], b = CP.ROLES[next];
    return h("div", { class: "pivot" },
      h("h3", { text: `If not, next up is ${b.name}` }),
      h("p", null, h("strong", { text: "How the work differs: " }), `${a.name} work: ${lowerFirst(a.oneLiner)} ${b.name} work: ${lowerFirst(b.oneLiner)}`),
      h("p", { class: "muted", text: b.dayToDay }));
  }

  function lowerFirst(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  function pivot() {
    const next = nextRole();
    if (next) return startSim(next);
    go({ view: "picker" });
  }

  function picker() {
    const allTopTried = !nextRole();
    main.append(
      h("section", { class: "card" },
        h("h2", { text: allTopTried ? "None of your top three felt right. That's useful to know." : "Pick a role to try" }),
        h("p", { text: allTopTried
          ? "Quiz results are only a starting point. Try any other role below, or go back and change your answers. Plenty of people find their fit later, after a first IT job or a university course."
          : "Choose any role to try its activity. Your match score is shown for each one." }),
        h("ul", { class: "role-picker" }, state.analysis.ranking.map(r => {
          const role = CP.ROLES[r.role];
          const done = state.tried.includes(r.role);
          return h("li", null, h("button", { class: "btn btn-block", type: "button", onclick: () => startSim(r.role) },
            h("strong", { text: `${role.name} · ${r.match}% match` }), h("span", { class: "muted", text: done ? " (tried already)" : "" }),
            h("span", { class: "small", text: role.oneLiner })));
        })),
        h("div", { class: "actions" },
          h("button", { class: "btn", type: "button", text: "Back to my matches", onclick: () => go({ view: "results" }) }),
          h("button", { class: "btn", type: "button", text: "Change my answers", onclick: () => go({ view: "assess", q: 0 }) })))
    );
  }

  /* ---------- Roadmap ---------- */
  function roadmap() {
    const id = state.chosen;
    const role = CP.ROLES[id], rm = CP.ROADMAPS[id];
    const country = CP.COUNTRIES[state.country] || CP.COUNTRIES.OTHER;
    const r = state.simResults[id];
    const rank = state.analysis.ranking.find(x => x.role === id);
    const skillRs = state.skill ? state.skill.results.filter(x => x.role === id) : [];
    const readiness = !r ? null : r.score >= 80 ? ["Strong instincts", "You picked this up fast. Push yourself with the harder projects below."]
      : r.score >= 50 ? ["Promising start", "You got the core ideas. The foundations stage below will fill the gaps."]
      : ["Early days", "That's completely normal for a first try. Start with the free foundations and you'll be surprised how quickly it clicks."];
    const title = state.name ? `${state.name}'s cyber security roadmap` : "Your cyber security roadmap";

    const adv = h("section", { class: "rm-section advanced", hidden: !state.advanced },
      h("h3", { text: "Master's and PhD track" }),
      h("p", { class: "muted", text: "Optional. Only worth it if you want to specialise deeply or do research. Many people work a few years first, and some employers help pay for a master's." }),
      h("p", null, h("strong", { text: `In ${country.name}: ` }), country.postgrad),
      h("h4", { text: "Master's specialisations to look for" }),
      h("ul", null, rm.advanced.masters.map(m => h("li", { text: m }))),
      h("h4", { text: "PhD research areas" }),
      h("ul", null, rm.advanced.phd.map(p => h("li", { text: p }))));

    const toggle = h("input", { type: "checkbox", id: "adv-toggle", checked: state.advanced, onchange: e => { state.advanced = e.target.checked; adv.hidden = !e.target.checked; save(); } });
    const countrySel = h("select", { id: "country", class: "input input-inline", onchange: e => go({ country: e.target.value, countryChosen: true }) },
      CP.COUNTRY_ORDER.map(c => h("option", { value: c, text: CP.COUNTRIES[c].name, selected: c === state.country })));
    const unis = CP.unisForRole(state.country, id);

    main.append(h("article", { class: "card roadmap", id: "roadmap" },
      h("div", { class: "rm-head" },
        h("p", { class: "eyebrow", text: title }),
        h("h2", { text: role.longName }),
        h("p", { class: "muted small", text: `Made for ${state.name || "you"} on ${new Date().toLocaleDateString()} · Study options for ${country.name}` }),
        h("div", { class: "country-row no-print" },
          h("label", { for: "country", text: "Showing universities and prices for" }), countrySel,
          state.countryChosen ? null : h("span", { class: "small muted", text: "(guessed from your device's time zone)" }))),

      h("div", { class: "rm-summary" },
        rank ? h("p", null, h("strong", { text: `${rank.match}% match. ` }), rank.reason) : null,
        skillRs.length ? h("p", null, h("strong", { text: `Skill check: ${skillRs.filter(x => x.correct).length} of ${skillRs.length} ${role.name} questions correct.` })) : null,
        readiness ? h("p", null, h("strong", { text: `Activity: ${r.score}/100, ${readiness[0]}. ` }), readiness[1]) : null),

      h("section", { class: "rm-section honest" },
        h("h3", { text: "Honest starting point" }),
        h("p", { text: role.entryReality })),

      h("section", { class: "rm-section" },
        h("h3", { text: "1. Portfolio projects to build before you graduate" }),
        h("p", { class: "muted", text: "Do them roughly in this order. Put each one on GitHub or a simple blog with a clear write-up. Projects you can talk about in an interview count for more than a long list of certificates." }),
        h("ol", { class: "projects" }, rm.projects.map(p => h("li", null,
          h("h4", { text: p.title }),
          h("p", { text: p.detail }),
          h("p", { class: "employer" }, h("strong", { text: "What employers look for: " }), p.employers))))),

      h("section", { class: "rm-section" },
        h("h3", { text: "2. Your academic pathway" }),
        h("h4", { text: "Bachelor's degree" }),
        h("p", null, h("strong", { text: rm.degree.primary })),
        h("p", { text: rm.degree.why }),
        h("dl", { class: "degree" },
          h("dt", { text: "Major" }), h("dd", { text: rm.degree.majors.join(" or ") }),
          h("dt", { text: "Minor" }), h("dd", { text: rm.degree.minors.join(", or ") }),
          h("dt", { text: "Electives" }), h("dd", null, h("ul", null, rm.degree.electives.map(e => h("li", { text: e }))))),

        h("div", { class: "local" },
          h("h4", { text: `Studying in ${country.name}` }),
          h("p", null, h("strong", { text: "What it's called: " }), country.degreeNames),
          h("p", null, h("strong", { text: "Getting in: " }), country.entry),
          unis.length ? h("div", null,
            h("p", null, h("strong", { text: `Universities worth researching for ${role.name}:` })),
            h("ul", { class: "unis" }, unis.map(u => h("li", null, h("strong", { text: u.name }), ` · ${u.program}`)))) : null,
          h("p", null, h("strong", { text: "Tip: " }), country.tip),
          h("p", { class: "small muted", text: "These are examples to research, not rankings or recommendations, and we aren't connected to any of them. Course names and entry requirements change, so check each university's own website. A bachelor's isn't the only route: an IT apprenticeship or diploma plus certifications can work too." })),

        h("div", { class: "toggle no-print" },
          toggle, h("label", { for: "adv-toggle", text: "I'm interested in a master's, a PhD or research" })),
        adv),

      h("section", { class: "rm-section" },
        h("h3", { text: "3. Courses and certifications, in order" }),
        h("p", { class: "muted", text: `Don't pay for anything too early. Certifications expire or get new versions, and the free resources at the top are enough until university. Prices below are rough guides in ${country.currency.label} and change often, so check the official site before you book. Many exams offer student discounts.` }),
        h("p", { class: "legend" }, Object.keys(CP.COST_TIERS).map(k => h("span", { class: `cost cost-${tierClass(k)}` },
          h("strong", { text: CP.COST_TIERS[k].label }), ` ${k === "free" ? "No cost" : country.currency.tiers[k]}`))),
        CP.STAGES.map(st => {
          const items = (rm.certs[st.id] || []).map(c => c.localCompetition ? localCompetition(country, c) : c);
          if (!items.length) return null;
          return h("div", { class: "stage" + (st.id === "later" ? " stage-later" : "") },
            h("h4", { text: st.label }),
            h("p", { class: "small muted", text: st.note }),
            h("ul", { class: "certs" }, items.map(c => h("li", null,
              h("div", { class: "cert-head" },
                c.url ? h("a", { href: c.url, target: "_blank", rel: "noopener noreferrer", class: "cert-link" }, h("strong", { text: c.name }), h("span", { class: "sr-only", text: " (opens in a new tab)" }))
                  : h("strong", { text: c.name }),
                h("span", { class: `cost cost-${tierClass(c.cost)}`, text: CP.COST_TIERS[c.cost].label })),
              h("p", { class: "small", text: `${c.kind} · ${c.by}` }),
              h("p", { text: c.why })))));
        })),

      h("section", { class: "rm-section" },
        h("h3", { text: "4. The unglamorous parts" }),
        h("p", { class: "muted", text: "Every job has them. Better to know now." }),
        h("ul", { class: "realities" }, role.realities.map(t => h("li", { text: t })))),

      h("section", { class: "rm-section disclaimer" },
        h("h3", { text: "Please read" }),
        h("ul", null,
          h("li", { text: "This roadmap is general information to help you explore. It is not professional career, education or financial advice, and we are not licensed career counsellors." }),
          h("li", { text: "Before you choose subjects, courses or spend money, talk it through with a parent or guardian and your school's careers adviser." }),
          h("li", { text: "No quiz can guarantee a job, a university place or a salary. Hiring depends on where you live, the job market when you graduate, and mostly on the skills and projects you can show." }),
          h("li", { text: "University names are examples, not endorsements. Course details, certification prices and versions change, so always check official websites. Information last reviewed December 2026." }))),

      h("div", { class: "actions no-print" },
        h("button", { class: "btn btn-primary", type: "button", text: "Download my roadmap (PDF)", onclick: () => printRoadmap(role) }),
        h("button", { class: "btn", type: "button", text: "Try another role", onclick: () => go({ view: "picker" }) }),
        h("button", { class: "btn", type: "button", text: "Start over", onclick: reset })),
      h("p", { class: "small muted no-print", text: "In the print window, choose \"Save as PDF\" as the destination. The file will be named after you and your role." })
    ));
  }

  function localCompetition(country, base) {
    if (country.competition) return { ...base, name: country.competition.name, by: country.competition.by, url: country.competition.url, why: country.competition.why };
    return { ...base, name: "A school cyber club or online CTF competition", by: "Ask your school or look for national programmes", why: "Team competitions and capture-the-flag events look great on a university application. picoCTF (above) runs one every year." };
  }

  function printRoadmap(role) {
    const before = document.title;
    const safe = s => s.replace(/[\\/:*?"<>|]/g, "").trim();
    document.title = safe(`${state.name ? state.name + " - " : ""}${role.name} roadmap`);
    const restore = () => { document.title = before; window.removeEventListener("afterprint", restore); };
    window.addEventListener("afterprint", restore);
    window.print();
  }

  function tierClass(k) { return { free: "free", "$": "1", "$$": "2", "$$$": "3" }[k]; }

  function reset() {
    try { localStorage.removeItem(KEY); localStorage.removeItem("cyberPathway.v1"); } catch { /* ignore */ }
    state = fresh();
    render();
  }

  document.getElementById("reset-link").addEventListener("click", e => { e.preventDefault(); reset(); });
  try { localStorage.removeItem("cyberPathway.v1"); } catch { /* old version's data */ }
  // Never resume into the loading screen or a half-finished timed question.
  if (state.view === "analyzing") state.view = state.analysis ? "results" : "assess";
  if (state.view === "skill" && !state.skill) state.view = "skillIntro";
  render();
})();
