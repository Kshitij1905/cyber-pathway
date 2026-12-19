/* App flow and state. State is saved to localStorage so a student can close
 * the tab and pick up where they left off. */
(function () {
  const h = CP.h;
  const KEY = "cyberPathway.v1";
  const main = document.getElementById("main");

  const STEPS = [
    { id: "assess", label: "Questions" },
    { id: "results", label: "Your matches" },
    { id: "sim", label: "Try the role" },
    { id: "fit", label: "Fit check" },
    { id: "roadmap", label: "Roadmap" }
  ];

  const fresh = () => ({ view: "welcome", q: 0, answers: {}, analysis: null, tried: [], simRole: null, simResults: {}, chosen: null, advanced: false });
  let state = load();

  function load() {
    try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY)) || {}); }
    catch { return fresh(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: carry on without saving */ } }
  function go(patch) { Object.assign(state, patch); save(); render(); }

  /* ---------- Shell ---------- */
  function stepIndicator() {
    const map = { welcome: -1, assess: 0, analyzing: 0, results: 1, sim: 2, fit: 3, roadmap: 4 };
    const cur = map[state.view];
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
    stepIndicator();
    main.replaceChildren();
    const views = { welcome, assess, analyzing, results, sim, fit, roadmap };
    (views[state.view] || welcome)();
    const heading = main.querySelector("h1, h2");
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  /* ---------- Welcome ---------- */
  function welcome() {
    const resuming = state.view === "welcome" && Object.keys(state.answers).length > 0;
    main.append(h("section", { class: "card hero" },
      h("h1", { text: "Find where you'd actually fit in cyber security" }),
      h("p", { class: "lead", text: "Answer 8 short, real-life questions. We'll show which security roles match how you think, let you try a 2 to 3 minute taste of the top one, and if it clicks, build you a study and career roadmap." }),
      h("ul", { class: "points" },
        h("li", { text: "About 10 to 15 minutes in total. No sign-up." }),
        h("li", { text: "No hype. We'll tell you the boring parts of each job too, and which ones you can't get straight out of school." }),
        h("li", { text: "Your answers stay in this browser. If AI analysis is switched on, your answers are sent for analysis but not stored." })),
      h("div", { class: "actions" },
        h("button", { class: "btn btn-primary", type: "button", text: resuming ? "Continue where I left off" : "Start", onclick: () => go({ view: "assess" }) }),
        resuming ? h("button", { class: "btn", type: "button", text: "Start over", onclick: reset }) : null)
    ));
  }

  /* ---------- Assessment ---------- */
  function assess() {
    const i = Math.min(state.q, CP.SCENARIOS.length - 1);
    const s = CP.SCENARIOS[i];
    const a = state.answers[s.id] || {};
    const textId = `open-${s.id}`;

    const form = h("form", { class: "card", novalidate: true, onsubmit: e => {
      e.preventDefault();
      const choice = form.querySelector(`input[name="${s.id}"]:checked`);
      if (!choice) { msg.textContent = "Pick the option that's closest to you."; form.querySelector("input").focus(); return; }
      const text = s.openPrompt ? form.querySelector(`#${textId}`).value.trim().slice(0, 280) : "";
      state.answers[s.id] = { choice: choice.value, text };
      if (i < CP.SCENARIOS.length - 1) go({ q: i + 1 });
      else runAnalysis();
    } });
    const msg = h("p", { class: "form-msg", role: "alert" });

    form.append(
      h("p", { class: "eyebrow", text: `Question ${i + 1} of ${CP.SCENARIOS.length}` }),
      h("div", { class: "progress", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": CP.SCENARIOS.length, "aria-valuenow": i, "aria-label": "Questions answered" },
        h("span", { style: `width:${(i / CP.SCENARIOS.length) * 100}%` })),
      h("h2", { text: s.title }),
      h("fieldset", { class: "q" },
        h("legend", { text: s.situation }),
        s.choices.map(c => h("label", { class: "opt" },
          h("input", { type: "radio", name: s.id, value: c.id, checked: a.choice === c.id }),
          h("span", { text: c.text })))),
      s.openPrompt ? h("div", { class: "open" },
        h("label", { for: textId, class: "q-label" }, s.openPrompt, h("span", { class: "muted", text: " (optional, but it helps the analysis)" })),
        h("textarea", { id: textId, class: "input", rows: 3, maxlength: 280, placeholder: "A sentence or two in your own words" })) : null,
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
    go({ view: "results", analysis, tried: [], simResults: {}, chosen: null });
  }

  function analyzing() {
    main.append(h("section", { class: "card center", "aria-busy": "true" },
      h("h2", { text: "Looking at your answers…" }),
      h("div", { class: "spinner", "aria-hidden": "true" }),
      h("p", { class: "muted", text: "This usually takes a few seconds." })));
  }

  /* ---------- Results ---------- */
  function results() {
    const an = state.analysis;
    if (!an) return go({ view: "assess" });
    const top = an.ranking[0];

    main.append(
      h("section", { class: "card" },
        h("p", { class: "eyebrow", text: "Your matches" }),
        h("h2", { text: `Best match: ${CP.ROLES[top.role].name}` }),
        h("p", { class: "lead", text: an.summary }),
        sourceNote(an),
        h("h3", { text: "How you think" }),
        h("p", { class: "muted", text: "Relative strengths from your answers. These aren't skills, just where your instincts pulled." }),
        h("ul", { class: "dims" }, CP.DIMENSIONS.map(d => h("li", null,
          h("div", { class: "dim-top" }, h("span", { text: d.label }), h("strong", { text: `${an.dimensions[d.id]}` })),
          h("div", { class: "bar", role: "img", "aria-label": `${d.label}: ${an.dimensions[d.id]} out of 100` }, h("span", { style: `width:${an.dimensions[d.id]}%` })))))
      ),
      h("section", { class: "card" },
        h("h3", { text: "All seven roles, ranked" }),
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
          h("button", { class: "btn btn-primary", type: "button", text: `Try a day as a ${CP.ROLES[top.role].name}`, onclick: () => startSim(top.role) }),
          h("button", { class: "btn", type: "button", text: "Change my answers", onclick: () => go({ view: "assess", q: 0 }) }))
      )
    );
  }

  function sourceNote(an) {
    if (an.source === "ai") return h("p", { class: "note", text: "Analysed by AI from your choices and written answers. It can get things wrong, so treat this as a starting point." });
    return h("p", { class: "note" },
      h("strong", { text: "Built-in scoring: " }),
      (an.fallbackReason ? an.fallbackReason + " " : ""),
      "It scores your choices and looks for a few keywords in what you wrote, so it's simpler than the AI analysis but works the same way every time.");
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
        h("p", { class: "eyebrow", text: `Try the role · about ${meta.minutes} minutes` }),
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
        h("h2", { text: "Did you actually enjoy doing this?" }),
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
    // All top three tried: let the student pick anything, or go back.
    main.replaceChildren(
      h("section", { class: "card" },
        h("h2", { text: "None of your top three felt right. That's useful to know." }),
        h("p", { text: "Quiz results are only a starting point. You can try any other role below, or go back and change your answers. Plenty of people also find their fit later, after a first IT job or a university course." }),
        h("ul", { class: "role-picker" }, CP.ROLE_ORDER.map(id => {
          const role = CP.ROLES[id];
          const done = state.tried.includes(id);
          return h("li", null, h("button", { class: "btn btn-block", type: "button", onclick: () => startSim(id) },
            h("strong", { text: role.name }), h("span", { class: "muted", text: done ? " (tried already)" : "" }),
            h("span", { class: "small", text: role.oneLiner })));
        })),
        h("div", { class: "actions" }, h("button", { class: "btn", type: "button", text: "Change my answers", onclick: () => go({ view: "assess", q: 0 }) })))
    );
    main.querySelector("h2").setAttribute("tabindex", "-1");
    main.querySelector("h2").focus();
  }

  /* ---------- Roadmap ---------- */
  function roadmap() {
    const id = state.chosen;
    const role = CP.ROLES[id], rm = CP.ROADMAPS[id];
    const r = state.simResults[id];
    const rank = state.analysis.ranking.find(x => x.role === id);
    const readiness = !r ? null : r.score >= 80 ? ["Strong instincts", "You picked this up fast. Keep stretching yourself with the harder projects below."]
      : r.score >= 50 ? ["Promising start", "You got the core ideas. The foundations stage below will fill the gaps."]
      : ["Early days", "That's completely normal for a first try. Start with the free foundations and you'll be surprised how quickly it clicks."];

    const adv = h("section", { class: "rm-section advanced", hidden: !state.advanced },
      h("h3", { text: "Master's and PhD track" }),
      h("p", { class: "muted", text: "Optional. Only worth it if you want to specialise deeply or do research. Many people work a few years first, and employers sometimes pay for a master's." }),
      h("h4", { text: "Master's specialisations to look for" }),
      h("ul", null, rm.advanced.masters.map(m => h("li", { text: m }))),
      h("h4", { text: "PhD research areas" }),
      h("ul", null, rm.advanced.phd.map(p => h("li", { text: p }))));

    const toggle = h("input", { type: "checkbox", id: "adv-toggle", checked: state.advanced, onchange: e => { state.advanced = e.target.checked; adv.hidden = !e.target.checked; save(); } });

    main.append(h("article", { class: "card roadmap", id: "roadmap" },
      h("div", { class: "rm-head" },
        h("p", { class: "eyebrow", text: "Your personalised roadmap" }),
        h("h2", { text: role.longName }),
        h("p", { class: "muted print-only", text: `Generated ${new Date().toLocaleDateString()} by Cyber Career Pathway` })),

      h("div", { class: "rm-summary" },
        rank ? h("p", null, h("strong", { text: `${rank.match}% match. ` }), rank.reason) : null,
        readiness ? h("p", null, h("strong", { text: `Activity result: ${r.score}/100, ${readiness[0]}. ` }), readiness[1]) : null),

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
        h("p", { class: "small muted", text: "Degree and course names vary by country and university. Look for these topics in course handbooks rather than exact titles. A bachelor's isn't the only route: some people get in through an IT apprenticeship or diploma plus certifications, though a degree opens more doors for graduate schemes." }),
        h("div", { class: "toggle no-print" },
          toggle, h("label", { for: "adv-toggle", text: "I'm interested in a master's, a PhD or research" })),
        adv),

      h("section", { class: "rm-section" },
        h("h3", { text: "3. Courses and certifications, in order" }),
        h("p", { class: "muted", text: "Don't pay for anything too early. Certifications expire or get new versions, and the free resources at the top are enough until university. Prices are rough US guides and change often, so check before you book." }),
        h("p", { class: "legend" }, Object.entries(CP.COST_TIERS).map(([k, v]) => h("span", { class: `cost cost-${tierClass(k)}` }, h("strong", { text: v.label }), ` ${v.desc}`))),
        CP.STAGES.map(st => {
          const items = rm.certs[st.id] || [];
          if (!items.length) return null;
          return h("div", { class: "stage" + (st.id === "later" ? " stage-later" : "") },
            h("h4", { text: st.label }),
            h("p", { class: "small muted", text: st.note }),
            h("ul", { class: "certs" }, items.map(c => h("li", null,
              h("div", { class: "cert-head" },
                h("strong", { text: c.name }),
                h("span", { class: `cost cost-${tierClass(c.cost)}`, text: CP.COST_TIERS[c.cost].label })),
              h("p", { class: "small", text: `${c.kind} · ${c.by}` }),
              h("p", { text: c.why })))));
        })),

      h("section", { class: "rm-section" },
        h("h3", { text: "4. The unglamorous parts" }),
        h("p", { class: "muted", text: "Every job has them. Better to know now." }),
        h("ul", { class: "realities" }, role.realities.map(t => h("li", { text: t })))),

      h("section", { class: "rm-section small muted" },
        h("p", { text: "No career quiz can guarantee a job, and nobody can promise a salary. Hiring depends on where you live, the job market when you graduate, and mostly on the skills and projects you can show. Use this as a plan to adjust, not a contract." })),

      h("div", { class: "actions no-print" },
        h("button", { class: "btn btn-primary", type: "button", text: "Download roadmap (PDF / Print)", onclick: () => window.print() }),
        h("button", { class: "btn", type: "button", text: "Try another role", onclick: () => go({ view: "results" }) }),
        h("button", { class: "btn", type: "button", text: "Start over", onclick: reset })),
      h("p", { class: "small muted no-print", text: "Tip: in the print window, choose \"Save as PDF\" as the destination." })
    ));
  }

  function tierClass(k) { return { free: "free", "$": "1", "$$": "2", "$$$": "3" }[k]; }

  function reset() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    state = fresh();
    render();
  }

  document.getElementById("reset-link").addEventListener("click", e => { e.preventDefault(); reset(); });
  // Never resume into the loading screen.
  if (state.view === "analyzing") state.view = state.analysis ? "results" : "assess";
  render();
})();
