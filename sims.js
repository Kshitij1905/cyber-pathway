/* "Try the role" micro-simulations. Each one renders into a container and
 * calls done(result) with:
 *   { score: 0-100, feedback: [{ ok, text }], approach: [string] }
 * All data is fictional. Nothing here touches a real system. */
window.CP = window.CP || {};

(function () {
  const h = CP.h;

  function timer() {
    const start = Date.now();
    return () => Math.round((Date.now() - start) / 1000);
  }

  function choiceGroup(name, legend, options, onChange) {
    return h("fieldset", { class: "q" },
      h("legend", { text: legend }),
      options.map(o => h("label", { class: "opt" },
        h("input", { type: "radio", name, value: o.id, onchange: () => onChange && onChange(o.id) }),
        h("span", { text: o.text })))
    );
  }

  function readRadio(root, name) {
    const el = root.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : null;
  }

  function brief(title, lines) {
    return h("div", { class: "brief" },
      h("p", { class: "brief-label", text: "Your brief" }),
      h("h3", { text: title }),
      lines.map(l => h("p", { text: l })));
  }

  function submitRow(label, onClick) {
    const msg = h("p", { class: "form-msg", role: "alert" });
    const btn = h("button", { class: "btn btn-primary", type: "button", text: label, onclick: () => onClick(msg) });
    return h("div", { class: "submit-row" }, btn, msg);
  }

  function secs(n) { return n < 60 ? `${n} second${n === 1 ? "" : "s"}` : `${Math.floor(n / 60)} min ${n % 60} s`; }

  /* ================= SOC: triage a log feed ================= */
  function soc(root, done) {
    const elapsed = timer();
    const events = [
      { id: 1, time: "01:12", src: "Antivirus", text: "Virus definitions updated on 48 laptops", detail: "Runs automatically every night from the vendor's update server.", bad: false },
      { id: 2, time: "01:47", src: "VPN", text: "j.nguyen: 1 failed login, then success a minute later", detail: "Same home IP address j.nguyen has used for the last 6 months.", bad: false },
      { id: 3, time: "02:03", src: "Email login", text: "m.osei: 27 failed logins in 2 minutes", detail: "All from 185.220.101.7, an overseas address never seen on this network before.", bad: true },
      { id: 4, time: "02:05", src: "Email login", text: "m.osei: successful login", detail: "From 185.220.101.7, the same address as the failed attempts. m.osei normally logs in from the office at 8:30.", bad: true },
      { id: 5, time: "02:07", src: "Mailbox", text: "m.osei: new inbox rule created", detail: "Forwards every email containing \"invoice\" to an outside webmail address, then deletes the original.", bad: true },
      { id: 6, time: "02:15", src: "Backup", text: "120 GB sent to backup storage", detail: "Scheduled nightly job. Same size as every other night this month.", bad: false },
      { id: 7, time: "02:20", src: "Network", text: "10.0.5.20 connected to 300 internal hosts", detail: "10.0.5.20 is the company's own vulnerability scanner. Scans are scheduled every Tuesday at 02:00.", bad: false },
      { id: 8, time: "02:31", src: "Server", text: "it.admin logged in to the file server", detail: "Inside an approved maintenance window (change ticket CHG-1182).", bad: false },
      { id: 9, time: "02:40", src: "Website", text: "312 'page not found' errors", detail: "From a verified search-engine crawler re-indexing old links.", bad: false },
      { id: 10, time: "02:52", src: "Printer", text: "Printer FL2-04 went offline", detail: "Out of paper sensor triggered. No network changes.", bad: false },
      { id: 11, time: "03:05", src: "Email filter", text: "Phishing email blocked and quarantined", detail: "Never reached the user's inbox. The filter handled it.", bad: false },
      { id: 12, time: "03:10", src: "Login", text: "r.chen signed in from a new laptop", detail: "IT replaced r.chen's laptop yesterday (ticket INC-5521). Same office network.", bad: false }
    ];
    const decisions = {};
    const opened = new Set();

    const rows = events.map(ev => {
      const det = h("p", { class: "log-detail", hidden: true, id: `soc-d${ev.id}`, text: ev.detail });
      const toggle = h("button", {
        class: "link-btn", type: "button", "aria-expanded": "false", "aria-controls": `soc-d${ev.id}`, text: "Details",
        onclick: () => {
          const show = det.hidden;
          det.hidden = !show;
          toggle.setAttribute("aria-expanded", String(show));
          opened.add(ev.id);
        }
      });
      const group = h("div", { class: "seg", role: "radiogroup", "aria-label": `Decision for event at ${ev.time}` },
        ["escalate", "dismiss"].map(v => h("label", { class: "seg-opt" },
          h("input", { type: "radio", name: `soc-${ev.id}`, value: v, onchange: () => { decisions[ev.id] = v; } }),
          h("span", { text: v === "escalate" ? "Escalate" : "Dismiss" }))));
      return h("li", { class: "log-row" },
        h("div", { class: "log-main" },
          h("span", { class: "log-time", text: ev.time }),
          h("span", { class: "log-src", text: ev.src }),
          h("span", { class: "log-text", text: ev.text }),
          toggle),
        det, group);
    });

    root.append(
      brief("Night shift at Brightline Logistics", [
        "You're the analyst on the overnight shift. Twelve alerts came in. Most are probably harmless, but something real might be in here.",
        "For each one, choose Escalate (needs action) or Dismiss (normal activity). Open Details when you're not sure. Real analysts check before they decide."
      ]),
      h("ol", { class: "log-list" }, rows),
      choiceGroup("soc-next", "You've escalated what you think is real. What should happen first?", [
        { id: "a", text: "Sign the account out everywhere, reset its password and remove the inbox rule, then hand over to the incident team." },
        { id: "b", text: "Shut down the whole email server until morning." },
        { id: "c", text: "Email m.osei and ask if it was them." },
        { id: "d", text: "Leave a note for the day shift." }
      ]),
      submitRow("Submit my triage", msg => {
        const undecided = events.filter(e => !decisions[e.id]).length;
        const next = readRadio(root, "soc-next");
        if (undecided || !next) {
          msg.textContent = undecided ? `You still have ${undecided} alert${undecided > 1 ? "s" : ""} to decide.` : "Pick what should happen first.";
          return;
        }
        let correct = 0, fp = 0, missed = 0;
        for (const e of events) {
          const esc = decisions[e.id] === "escalate";
          if (esc === e.bad) correct++;
          else if (esc) fp++;
          else missed++;
        }
        const score = Math.round((correct / events.length) * 75 + (next === "a" ? 25 : 0));
        const feedback = [
          { ok: missed === 0, text: missed === 0 ? "You caught all three linked events: a password-guessing burst, a successful login from the same address, and a forwarding rule set up straight after." : `You missed ${missed} of the three linked events. The failed logins, the successful login from the same overseas address, and the new forwarding rule are one attack in progress.` },
          { ok: fp === 0, text: fp === 0 ? "No false alarms. You dismissed the scheduled and explained activity." : `You escalated ${fp} harmless event${fp > 1 ? "s" : ""}. In a real SOC, every false escalation takes someone's time, so checking the details first matters.` },
          { ok: next === "a", text: next === "a" ? "Right first move: contain the account quickly without breaking things for everyone else." : "The best first step is to contain the one account (sign out, reset, remove the rule) and hand over. Shutting everything down or waiting both cause bigger problems." }
        ];
        const approach = [
          `Opened the details on ${opened.size} of 12 alerts before deciding.`,
          `Finished in ${secs(elapsed())}.`
        ];
        done({ score, feedback, approach });
      })
    );
  }

  /* ================= GRC: budget vs risk vs usability ================= */
  function grc(root, done) {
    const elapsed = timer();
    const BUDGET = 10000;
    const controls = [
      { id: "mfa", name: "Two-step login (MFA) for email and the patient system", cost: 1200, risk: 25, pain: 1, req: "Required by the clinic's cyber insurance" },
      { id: "enc", name: "Encrypt all laptops", cost: 600, risk: 12, pain: 0, req: "Required by health privacy law for devices holding patient data" },
      { id: "backup", name: "Offline backups, restore-tested every month", cost: 2000, risk: 25, pain: 0 },
      { id: "training", name: "Short phishing training for staff, four times a year", cost: 900, risk: 15, pain: 1 },
      { id: "patch", name: "Automatic patching tool for all computers", cost: 1500, risk: 15, pain: 1 },
      { id: "soc", name: "24/7 outsourced security monitoring service", cost: 9000, risk: 20, pain: 0 },
      { id: "fw", name: "Premium firewall upgrade", cost: 3500, risk: 8, pain: 0 },
      { id: "usb", name: "Block all USB devices and personal phones", cost: 300, risk: 5, pain: 3, warn: "Front desk uses a USB scanner for insurance cards." },
      { id: "rotate", name: "Force password changes every 30 days", cost: 0, risk: 0, pain: 2 }
    ];
    const picked = new Set();
    const bestRisk = (() => {
      let best = 0;
      const n = controls.length;
      for (let m = 0; m < 1 << n; m++) {
        let c = 0, r = 0, okReq = true;
        controls.forEach((ct, i) => { if (m & (1 << i)) { c += ct.cost; r += ct.risk; } else if (ct.req) okReq = false; });
        if (okReq && c <= BUDGET) best = Math.max(best, Math.min(100, r));
      }
      return best;
    })();

    const meters = h("div", { class: "meters", "aria-live": "polite" });
    function renderMeters() {
      let cost = 0, risk = 0, pain = 0;
      for (const id of picked) { const c = controls.find(x => x.id === id); cost += c.cost; risk += c.risk; pain += c.pain; }
      risk = Math.min(100, risk);
      const remaining = Math.max(0, 100 - risk);
      meters.replaceChildren(
        meter("Budget used", `$${cost.toLocaleString()} of $${BUDGET.toLocaleString()}`, cost / BUDGET, cost > BUDGET),
        meter("Risk left", `${remaining} / 100`, remaining / 100, remaining > 60),
        meter("Staff frustration", ["None", "Low", "Some", "Noticeable", "High", "Very high"][Math.min(pain, 5)], pain / 6, pain >= 4)
      );
      return { cost, risk, pain };
    }
    function meter(label, value, frac, warn) {
      return h("div", { class: "meter" + (warn ? " warn" : "") },
        h("div", { class: "meter-top" }, h("span", { text: label }), h("strong", { text: value })),
        h("div", { class: "meter-bar", "aria-hidden": "true" }, h("span", { style: `width:${Math.min(100, Math.round(frac * 100))}%` })));
    }

    const list = h("ul", { class: "control-list" }, controls.map(c =>
      h("li", null, h("label", { class: "control" },
        h("input", { type: "checkbox", value: c.id, onchange: e => { e.target.checked ? picked.add(c.id) : picked.delete(c.id); renderMeters(); } }),
        h("span", { class: "control-body" },
          h("span", { class: "control-name", text: c.name }),
          h("span", { class: "control-meta", text: `$${c.cost.toLocaleString()} a year` + (c.cost === 0 ? " (free)" : "") }),
          c.req ? h("span", { class: "tag tag-req", text: c.req }) : null,
          c.warn ? h("span", { class: "tag tag-warn", text: c.warn }) : null)))));

    const why = h("textarea", { id: "grc-why", rows: 3, maxlength: 300, class: "input" });

    root.append(
      brief("Advising Harbourview Dental (12 staff)", [
        "The practice manager has $10,000 a year for security and asks you what to buy. Some items are required by law or by their insurance. Everything else is a judgement call.",
        "Pick a set of controls. Watch the meters: you can't fix every risk, and staff have to be able to do their jobs."
      ]),
      meters, list,
      h("label", { for: "grc-why", class: "q-label", text: "In a sentence or two: which risk are you choosing to accept, and why?" }),
      why,
      submitRow("Send my recommendation", msg => {
        const { cost, risk, pain } = renderMeters();
        if (cost > BUDGET) { msg.textContent = `That's $${(cost - BUDGET).toLocaleString()} over budget. Drop something.`; return; }
        if (!picked.size) { msg.textContent = "Pick at least one control."; return; }
        const missingReq = controls.filter(c => c.req && !picked.has(c.id));
        const reqScore = missingReq.length ? 0 : 40;
        const riskScore = Math.round(Math.min(1, risk / bestRisk) * 40);
        const painScore = Math.max(0, 20 - Math.max(0, pain - 2) * 5);
        const score = reqScore + riskScore + painScore;
        const feedback = [
          { ok: !missingReq.length, text: missingReq.length ? `You left out something mandatory: ${missingReq.map(c => c.name.toLowerCase()).join(" and ")}. In GRC, legal and contractual requirements come first, even before the 'best' risk reduction.` : "You covered both mandatory items first. That's exactly how GRC people start." },
          { ok: risk >= bestRisk * 0.85, text: risk >= bestRisk * 0.85 ? "Strong risk reduction for the money. Backups, MFA and patching give small businesses the most protection per dollar." : "There was more protection available within budget. The 24/7 monitoring service eats almost the whole budget, while backups, MFA, patching and training together cut far more risk for less." },
          { ok: !picked.has("rotate"), text: picked.has("rotate") ? "Forcing password changes every 30 days sounds secure but current guidance (NIST SP 800-63B) advises against it: people just pick weaker, predictable passwords. A good GRC analyst knows the current standards, not just the old habits." : "You skipped forced 30-day password changes. Good call: current NIST guidance advises against routine forced changes." },
          { ok: !picked.has("usb"), text: picked.has("usb") ? "Blocking all USB devices would stop the front desk scanning insurance cards. Controls that break the business get quietly worked around." : "You avoided the USB ban that would have broken the front desk's card scanner." }
        ];
        const approach = [
          `Spent $${cost.toLocaleString()} of $${BUDGET.toLocaleString()} and removed ${risk} of 100 risk points (best possible within budget: ${bestRisk}).`,
          why.value.trim() ? "Wrote down which risk was accepted and why, which is what a real risk register needs." : "Didn't record which risk was accepted. In real GRC work, accepted risks are always written down and signed off.",
          `Finished in ${secs(elapsed())}.`
        ];
        done({ score, feedback, approach, written: why.value.trim() });
      })
    );
    renderMeters();
  }

  /* ================= Architecture: place controls on a diagram ================= */
  function architect(root, done) {
    const elapsed = timer();
    const controls = [
      { id: "mfa", name: "MFA (two-step login)" },
      { id: "fw", name: "Firewall / network segmentation" },
      { id: "enc", name: "Encryption" },
      { id: "lp", name: "Least privilege" },
      { id: "log", name: "Logging and alerts" }
    ];
    const nodes = [
      { id: "web", label: "Web server", area: "web", flaw: "Someone tried 5,000 logins overnight and nobody found out until a customer complained.", fix: "log" },
      { id: "db", label: "Customer database", area: "db", flaw: "Accepts connections straight from the internet, not just from the web server.", fix: "fw" },
      { id: "admin", label: "Admin panel", area: "admin", flaw: "Reachable from anywhere and protected by a password only.", fix: "mfa" },
      { id: "backup", label: "Cloud backups", area: "backup", flaw: "Copies of the database sit in cloud storage as plain, readable files.", fix: "enc" },
      { id: "staff", label: "Staff accounts", area: "staff", flaw: "Every account, including interns', has full admin rights on every system.", fix: "lp" }
    ];
    const placed = {};
    let changes = 0;

    function rebuildSelects() {
      for (const n of nodes) {
        const sel = root.querySelector(`#arch-${n.id}`);
        const current = placed[n.id] || "";
        sel.replaceChildren(h("option", { value: "", text: "Choose a control…" }),
          ...controls.map(c => {
            const usedElsewhere = Object.entries(placed).some(([k, v]) => v === c.id && k !== n.id);
            const o = h("option", { value: c.id, text: c.name + (usedElsewhere ? " (used)" : "") });
            if (usedElsewhere) o.disabled = true;
            if (c.id === current) o.selected = true;
            return o;
          }));
        sel.closest(".node").classList.toggle("has-control", !!current);
      }
    }

    const diagram = h("div", { class: "diagram", role: "group", "aria-label": "System diagram" },
      h("div", { class: "zone zone-internet", style: "grid-area:internet" }, h("strong", { text: "Internet" }), h("span", { text: "Customers and attackers alike" })),
      nodes.map(n => h("div", { class: "node", style: `grid-area:${n.area}` },
        h("strong", { text: n.label }),
        h("p", { class: "flaw", text: n.flaw }),
        h("label", { class: "sr-only", for: `arch-${n.id}`, text: `Control for ${n.label}` }),
        h("select", { id: `arch-${n.id}`, class: "input", onchange: e => { placed[n.id] = e.target.value; if (!e.target.value) delete placed[n.id]; changes++; rebuildSelects(); } })
      )),
      h("div", { class: "arrow", style: "grid-area:a1", "aria-hidden": "true", text: "↓" }),
      h("div", { class: "arrow", style: "grid-area:a2", "aria-hidden": "true", text: "↓" }),
      h("div", { class: "arrow", style: "grid-area:a3", "aria-hidden": "true", text: "↓" })
    );

    root.append(
      brief("Design review for an online bookshop", [
        "Before launch, the team asks you to review their design. Each part of the system below has one flaw.",
        "Assign the control that best fixes each flaw. Each control can be used once."
      ]),
      diagram,
      submitRow("Submit design review", msg => {
        if (Object.keys(placed).length < nodes.length) { msg.textContent = "Every part of the system needs a control."; return; }
        const right = nodes.filter(n => placed[n.id] === n.fix);
        const score = Math.round((right.length / nodes.length) * 100);
        const why = {
          web: "Logging and alerts: you can't respond to what you can't see.",
          db: "Firewall / segmentation: the database should only talk to the web server, never to the open internet.",
          admin: "MFA: a stolen or guessed password alone is no longer enough to get in.",
          backup: "Encryption: if the storage leaks, the files are unreadable without the key.",
          staff: "Least privilege: give people only the access their job needs, so one compromised intern account can't take down everything."
        };
        const feedback = nodes.map(n => ({ ok: placed[n.id] === n.fix, text: `${n.label}. ${why[n.id]}` }));
        const approach = [
          `Matched ${right.length} of ${nodes.length} controls correctly.`,
          changes > nodes.length + 2 ? "Changed your mind a few times, which is normal in design work: reviewing your own choices is a good habit." : "Made decisions quickly with few changes.",
          `Finished in ${secs(elapsed())}.`
        ];
        done({ score, feedback, approach });
      })
    );
    rebuildSelects();
  }

  /* ================= Pen testing: broken access control ================= */
  function pentest(root, done) {
    const elapsed = timer();
    const records = {
      1042: { name: "Test Student (you)", grades: [["Maths", "B+"], ["Biology", "A-"], ["History", "B"]] },
      1041: { name: "Priya S.", grades: [["Maths", "A"], ["Chemistry", "B+"], ["English", "A-"]] },
      1043: { name: "Tom W.", grades: [["Maths", "C+"], ["Physics", "B"], ["Art", "A"]] },
      1040: { name: "Lena K.", grades: [["Maths", "B"], ["French", "A"], ["History", "B+"]] }
    };
    const BASE = "https://studyhub.example/grades?student_id=";
    let viewedOther = false, attempts = 0, outOfScope = 0, hintUsed = false;

    const urlInput = h("input", { id: "pt-url", class: "input url-input", value: BASE + "1042", spellcheck: "false", autocomplete: "off" });
    const page = h("div", { class: "mock-page", "aria-live": "polite" });

    function load() {
      attempts++;
      let u;
      try { u = new URL(urlInput.value.trim()); } catch { return show404("That doesn't look like a valid address."); }
      if (u.hostname !== "studyhub.example") { outOfScope++; return showNote("Out of scope", "That site isn't covered by your test agreement. Testing it would be illegal. Stay on studyhub.example."); }
      if (u.pathname !== "/grades") { outOfScope++; return showNote("Out of scope", "Your agreement only covers the /grades page. Stick to the scope you were given."); }
      const id = Number(u.searchParams.get("student_id"));
      const rec = records[id];
      if (!rec) return show404(`No student found with ID ${u.searchParams.get("student_id") || "(blank)"}.`);
      if (id !== 1042) viewedOther = true;
      page.replaceChildren(
        h("p", { class: "mock-header", text: "StudyHub · My grades" }),
        h("p", null, h("strong", { text: "Student: " }), rec.name, ` (ID ${id})`),
        h("table", { class: "mock-table" },
          h("thead", null, h("tr", null, h("th", { text: "Subject" }), h("th", { text: "Grade" }))),
          h("tbody", null, rec.grades.map(g => h("tr", null, h("td", { text: g[0] }), h("td", { text: g[1] }))))),
        id !== 1042 ? h("p", { class: "callout", text: "Wait. You're logged in as student 1042, but you're looking at someone else's grades." }) : null
      );
    }
    function show404(t) { page.replaceChildren(h("p", { class: "mock-header", text: "StudyHub" }), h("p", { text: t })); }
    function showNote(title, t) { page.replaceChildren(h("p", { class: "mock-header", text: title }), h("p", { class: "callout", text: t })); }

    const hint = h("p", { class: "hint", hidden: true, text: "Hint: the page decides whose grades to show from the number at the end of the address. What happens if you change it to a neighbouring number?" });

    root.append(
      brief("Authorised test of StudyHub's grades page", [
        "A school has hired your company to test its student portal. You have a signed agreement covering only the grades page on studyhub.example, and a test account (student 1042).",
        "Explore the page using the address bar below. Your job is to find whether a student could see data they shouldn't."
      ]),
      h("div", { class: "mock-browser" },
        h("form", { class: "url-bar", onsubmit: e => { e.preventDefault(); load(); } },
          h("label", { for: "pt-url", class: "sr-only", text: "Address" }),
          urlInput,
          h("button", { class: "btn btn-small", type: "submit", text: "Go" })),
        page),
      h("button", { class: "link-btn", type: "button", text: "I'm stuck, show a hint", onclick: () => { hint.hidden = false; hintUsed = true; } }),
      hint,
      choiceGroup("pt-flaw", "What's the security flaw?", [
        { id: "a", text: "The server doesn't check that the logged-in student owns the record they're asking for." },
        { id: "b", text: "The site uses HTTPS." },
        { id: "c", text: "Student IDs are numbers." },
        { id: "d", text: "The page loads too slowly." }
      ]),
      choiceGroup("pt-act", "You've confirmed it. What do you do now?", [
        { id: "a", text: "Stop, record minimal evidence (one example), and report it to the client straight away." },
        { id: "b", text: "Download every student's grades to prove how bad it is." },
        { id: "c", text: "Change a grade to show the impact." },
        { id: "d", text: "Post about it online so the school fixes it faster." }
      ]),
      choiceGroup("pt-fix", "What fix do you recommend in your report?", [
        { id: "a", text: "On every request, the server checks the record belongs to the logged-in user." },
        { id: "b", text: "Replace the student ID with a long random code." },
        { id: "c", text: "Add a CAPTCHA to the page." },
        { id: "d", text: "Tell students not to edit the address bar." }
      ]),
      submitRow("Submit my findings", msg => {
        const flaw = readRadio(root, "pt-flaw"), act = readRadio(root, "pt-act"), fix = readRadio(root, "pt-fix");
        if (!flaw || !act || !fix) { msg.textContent = "Answer all three questions first."; return; }
        const score = (viewedOther ? 25 : 0) + (flaw === "a" ? 25 : 0) + (act === "a" ? 25 : 0) + (fix === "a" ? 25 : fix === "b" ? 10 : 0);
        const feedback = [
          { ok: viewedOther, text: viewedOther ? "You confirmed the flaw yourself by changing the student ID. Testers prove issues, they don't guess." : "You didn't actually confirm the flaw in the page. Changing student_id to 1041 or 1043 shows another student's grades." },
          { ok: flaw === "a", text: "This is called broken access control (sometimes IDOR). It tops the OWASP Top 10 list of web risks and is one of the most common real findings." },
          { ok: act === "a", text: act === "a" ? "Exactly right. Minimal evidence, report fast. Grabbing more data than you need, or changing anything, can break the law and your contract, even on an authorised test." : "Professional testers take the smallest proof they need and report quickly. Downloading data, changing grades or posting publicly would break the agreement and probably the law." },
          { ok: fix === "a", text: fix === "a" ? "Right fix: the server has to check ownership every time." : fix === "b" ? "Random IDs make guessing harder but don't fix the real problem. The server still needs to check ownership." : "The real fix is a server-side ownership check on every request." }
        ];
        const approach = [
          `Tried ${attempts} address${attempts === 1 ? "" : "es"}${outOfScope ? `, ${outOfScope} of them outside the agreed scope` : ", all inside the agreed scope"}.`,
          hintUsed ? "Used the hint." : "Found the approach without a hint.",
          `Finished in ${secs(elapsed())}.`
        ];
        done({ score, feedback, approach });
      })
    );
    load();
    attempts = 0;
  }

  /* ================= DFIR: rebuild the timeline ================= */
  function dfir(root, done) {
    const elapsed = timer();
    const clues = [
      { id: 1, src: "Email gateway", time: "09:02", text: "Email titled \"Updated payroll form\" with a Word attachment delivered to a.kim." },
      { id: 2, src: "Laptop AK-07", time: null, text: "a.kim opened payroll_form.docm. A macro inside it started a PowerShell command." },
      { id: 3, src: "Firewall", time: "09:15", text: "AK-07 began contacting an unknown server (203.0.113.50) every 60 seconds." },
      { id: 4, src: "Laptop AK-07", time: null, text: "A password-dumping tool ran in memory and pulled saved admin credentials." },
      { id: 5, src: "File server", time: "11:05", text: "The IT admin account logged in from AK-07. It normally only logs in from the IT room." },
      { id: 6, src: "File server", time: "11:20", text: "Thousands of files renamed to .locked. A ransom note appeared." }
    ];
    let order = CP.shuffle(clues, 7).map(c => c.id);
    if (order.join() === "1,2,3,4,5,6") order = [3, 1, 6, 2, 5, 4];
    let moves = 0;
    const list = h("ol", { class: "clue-list" });

    function render(focusId, dir) {
      list.replaceChildren(...order.map((id, i) => {
        const c = clues.find(x => x.id === id);
        return h("li", { class: "clue" },
          h("div", { class: "clue-body" },
            h("span", { class: "clue-src", text: `${c.src} · ${c.time ? c.time : "time not recorded"}` }),
            h("span", { text: c.text })),
          h("div", { class: "clue-move" },
            h("button", { class: "btn btn-small", type: "button", "aria-label": `Move up: ${c.text}`, disabled: i === 0, dataset: { id, dir: "up" }, text: "↑", onclick: () => move(i, -1, id, "up") }),
            h("button", { class: "btn btn-small", type: "button", "aria-label": `Move down: ${c.text}`, disabled: i === order.length - 1, dataset: { id, dir: "down" }, text: "↓", onclick: () => move(i, 1, id, "down") })));
      }));
      if (focusId) {
        const btn = list.querySelector(`button[data-id="${focusId}"][data-dir="${dir}"]:not([disabled])`) || list.querySelector(`button[data-id="${focusId}"]:not([disabled])`);
        if (btn) btn.focus();
      }
    }
    function move(i, d, id, dir) {
      const j = i + d;
      [order[i], order[j]] = [order[j], order[i]];
      moves++;
      render(id, dir);
      CP.announce(`Moved to position ${j + 1}.`);
    }

    root.append(
      brief("Ransomware at Corwin Engineering", [
        "Files on the company's file server have just been encrypted. You've pulled six clues from different logs. Two don't have timestamps, so you'll have to reason about where they fit.",
        "Put the clues in the order they happened (first at the top), then choose how to contain the attack."
      ]),
      list,
      choiceGroup("df-entry", "How did the attacker first get in?", [
        { id: "a", text: "A phishing email with a malicious macro attachment." },
        { id: "b", text: "Guessing the admin password over the internet." },
        { id: "c", text: "A broken firewall." },
        { id: "d", text: "Someone plugged in a USB stick." }
      ]),
      choiceGroup("df-contain", "What's the best containment step right now?", [
        { id: "a", text: "Cut AK-07 and the file server off the network but leave them powered on, and disable the stolen admin account." },
        { id: "b", text: "Wipe and reinstall AK-07 straight away." },
        { id: "c", text: "Pay the ransom so everything goes back to normal." },
        { id: "d", text: "Switch off the company's internet for a week." }
      ]),
      submitRow("Submit my timeline", msg => {
        const entry = readRadio(root, "df-entry"), contain = readRadio(root, "df-contain");
        if (!entry || !contain) { msg.textContent = "Answer both questions first."; return; }
        let pairs = 0, good = 0;
        for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) { pairs++; if (order[i] < order[j]) good++; }
        const orderFrac = good / pairs;
        const exact = order.join() === "1,2,3,4,5,6";
        const score = Math.round(orderFrac * 50) + (entry === "a" ? 20 : 0) + (contain === "a" ? 30 : 0);
        const feedback = [
          { ok: exact, text: exact ? "Perfect timeline: email, macro, call-out to the attacker's server, password theft, admin login, then encryption." : "The real order: email delivered (09:02), attachment opened and macro ran (must be between 09:02 and 09:15), laptop calls the attacker's server (09:15), passwords dumped (must be before the 11:05 admin login), admin login, then encryption." },
          { ok: entry === "a", text: "The attacker got in through the phishing email. Knowing the entry point tells you what else to check: did anyone else get that email?" },
          { ok: contain === "a", text: contain === "a" ? "Good containment. Isolate, keep the machines on so memory evidence survives, and kill the stolen account." : "Isolate the affected machines but keep them powered on (memory holds evidence), and disable the stolen admin account. Wiping destroys evidence and doesn't stop the attacker's admin access. Paying the ransom funds criminals and doesn't guarantee recovery." }
        ];
        const approach = [
          `${Math.round(orderFrac * 100)}% of clue pairs in the right order, using ${moves} moves.`,
          `Finished in ${secs(elapsed())}.`
        ];
        done({ score, feedback, approach });
      })
    );
    render();
  }

  /* ================= Cloud / AppSec: code and config review ================= */
  function cloudappsec(root, done) {
    const elapsed = timer();
    const lines = [
      { n: 1, code: "# deploy.yaml  (homework upload service)", bad: false },
      { n: 2, code: "region: eu-west-1", bad: false },
      { n: 3, code: "storage_bucket: student-uploads", bad: false },
      { n: 4, code: "  public_read: true", bad: true, why: "Anyone on the internet can read every student's uploaded homework." },
      { n: 5, code: "  access_logging: enabled", bad: false },
      { n: 6, code: "app_role_permissions: [\"*\"]  # on all resources", bad: true, why: "The app can do anything to everything. If it's compromised, so is the whole account." },
      { n: 7, code: "https_only: true", bad: false },
      { n: 8, code: "// server.js", bad: false },
      { n: 9, code: "const API_KEY = \"sk_live_51Hf9xQ2...\";", bad: true, why: "A live secret key hard-coded in source. Anyone who sees the repo can use it. Secrets belong in a secret manager." },
      { n: 10, code: "const hash = await bcrypt.hash(password, 12);", bad: false },
      { n: 11, code: "db.query(\"SELECT * FROM users WHERE email = '\" + email + \"'\");", bad: true, why: "User input glued straight into a SQL query. This allows SQL injection." },
      { n: 12, code: "res.setTimeout(30000);", bad: false }
    ];
    const flagged = new Set();
    const list = h("ol", { class: "code-list", "aria-label": "Code and configuration lines" }, lines.map(l =>
      h("li", null, h("button", {
        type: "button", class: "code-line", "aria-pressed": "false",
        onclick: e => {
          const b = e.currentTarget;
          flagged.has(l.n) ? flagged.delete(l.n) : flagged.add(l.n);
          b.setAttribute("aria-pressed", String(flagged.has(l.n)));
        }
      }, h("span", { class: "ln", "aria-hidden": "true", text: String(l.n).padStart(2, " ") }), h("code", { text: l.code })))));

    root.append(
      brief("Security review before a release", [
        "A developer asks you to check their change before it goes live. It's a cloud config plus a bit of server code.",
        "Click every line that's a security problem (click again to unflag). Not everything is wrong. Real reviews are mostly confirming things are fine."
      ]),
      list,
      choiceGroup("ca-fix", "Best fix for the database query on line 11?", [
        { id: "a", text: "Use a parameterised query so input is never treated as code." },
        { id: "b", text: "Block emails containing an apostrophe." },
        { id: "c", text: "Hide the error messages." },
        { id: "d", text: "Make the database password longer." }
      ]),
      submitRow("Submit my review", msg => {
        const fix = readRadio(root, "ca-fix");
        if (!flagged.size) { msg.textContent = "Flag at least one line."; return; }
        if (!fix) { msg.textContent = "Pick a fix for line 11."; return; }
        const bad = lines.filter(l => l.bad);
        const caught = bad.filter(l => flagged.has(l.n)).length;
        const fp = [...flagged].filter(n => !lines.find(l => l.n === n).bad).length;
        const flagScore = Math.max(0, caught / bad.length - fp * 0.1);
        const score = Math.round(flagScore * 75 + (fix === "a" ? 25 : 0));
        const feedback = bad.map(l => ({ ok: flagged.has(l.n), text: `Line ${l.n}: ${l.why}` }));
        if (fp) feedback.push({ ok: false, text: `You flagged ${fp} line${fp > 1 ? "s" : ""} that were fine. Lines like HTTPS-only, access logging and bcrypt password hashing are good practice. Developers stop listening to reviewers who flag too much.` });
        feedback.push({ ok: fix === "a", text: "Parameterised queries are the standard fix for SQL injection. Filtering characters is easy to get around." });
        const approach = [`Caught ${caught} of ${bad.length} real issues with ${fp} false alarm${fp === 1 ? "" : "s"}.`, `Finished in ${secs(elapsed())}.`];
        done({ score, feedback, approach });
      })
    );
  }

  /* ================= Research / Cryptography: break a cipher ================= */
  function research(root, done) {
    const elapsed = timer();
    const PLAIN = "THE BEST WAY TO LEARN SECURITY IS TO KEEP ASKING HOW THINGS REALLY WORK";
    const SHIFT = 11;
    const shiftText = (t, k) => t.replace(/[A-Z]/g, ch => String.fromCharCode(((ch.charCodeAt(0) - 65 + k + 26) % 26) + 65));
    const CIPHER = shiftText(PLAIN, SHIFT);
    let tries = 0, usedChart = false;

    const counts = {};
    for (const ch of CIPHER.replace(/[^A-Z]/g, "")) counts[ch] = (counts[ch] || 0) + 1;
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxC = top[0][1];

    const chart = h("div", { class: "freq", hidden: true },
      h("p", { text: "Most common letters in the scrambled message. In English, E and T are usually the most common." }),
      h("ul", { class: "freq-list" }, top.map(([ch, c]) =>
        h("li", null, h("span", { class: "freq-l", text: ch }), h("span", { class: "freq-bar", style: `width:${Math.round(c / maxC * 100)}%` }), h("span", { class: "freq-n", text: String(c) })))));

    const out = h("p", { class: "decoded", "aria-live": "polite" });
    const range = h("input", { type: "range", min: 0, max: 25, value: 0, id: "rs-shift", class: "range" });
    const val = h("output", { for: "rs-shift", text: "0" });
    function update() {
      const k = Number(range.value);
      val.textContent = String(k);
      out.textContent = shiftText(CIPHER, -k);
    }
    range.addEventListener("input", () => { tries++; update(); });

    root.append(
      brief("An intercepted message", [
        "You've intercepted a message scrambled with a shift cipher: every letter is moved the same number of places along the alphabet.",
        "Find the shift that turns it back into English. Then answer two questions about why ciphers like this fail and what modern encryption does differently."
      ]),
      h("p", { class: "cipher" }, h("span", { class: "sr-only", text: "Scrambled message: " }), CIPHER),
      h("button", { class: "link-btn", type: "button", text: "Show letter frequencies", onclick: () => { chart.hidden = false; usedChart = true; } }),
      chart,
      h("div", { class: "range-row" }, h("label", { for: "rs-shift", text: "Shift back by" }), range, val),
      out,
      choiceGroup("rs-weak", "Why is this kind of cipher weak?", [
        { id: "a", text: "There are only 25 possible keys, and letter patterns survive, so it can be broken in seconds." },
        { id: "b", text: "Because the message is short." },
        { id: "c", text: "Because it only uses capital letters." },
        { id: "d", text: "It isn't weak as long as the shift stays secret." }
      ]),
      choiceGroup("rs-modern", "Why is modern encryption like AES considered strong?", [
        { id: "a", text: "The number of possible keys is so huge that trying them all isn't feasible, and experts have publicly attacked it for decades without breaking it." },
        { id: "b", text: "Its method is kept secret." },
        { id: "c", text: "It's newer, so attackers haven't learned it yet." },
        { id: "d", text: "It turns letters into numbers." }
      ]),
      submitRow("Submit my answer", msg => {
        const weak = readRadio(root, "rs-weak"), modern = readRadio(root, "rs-modern");
        if (!weak || !modern) { msg.textContent = "Answer both questions first."; return; }
        const solved = Number(range.value) === SHIFT;
        const score = (solved ? 40 : 0) + (weak === "a" ? 30 : 0) + (modern === "a" ? 30 : 0);
        const feedback = [
          { ok: solved, text: solved ? `Cracked it: shift ${SHIFT} gives "${PLAIN}".` : `The shift was ${SHIFT}. The most common scrambled letter (P) lines up with E, the most common letter in English.` },
          { ok: weak === "a", text: "A shift cipher has only 25 real keys, and it keeps letter frequencies intact. Both make it trivial to break." },
          { ok: modern === "a", text: modern === "a" ? "Right. Strong encryption is public and heavily studied (Kerckhoffs's principle). Only the key is secret." : "Modern encryption is public. Its strength comes from an enormous key space and decades of open analysis, not secrecy of the method (Kerckhoffs's principle)." }
        ];
        const approach = [
          usedChart ? "Used frequency analysis, which is how cryptanalysts actually attack classical ciphers." : "Solved by trying shifts rather than by frequency analysis. Both work here, but only analysis scales to harder ciphers.",
          `Finished in ${secs(elapsed())}.`
        ];
        done({ score, feedback, approach });
      })
    );
    update();
  }

  CP.SIMS = { soc, grc, architect, pentest, dfir, cloudappsec, research };
  CP.SIM_META = {
    soc: { title: "Triage a night shift's alerts", minutes: "2-3" },
    grc: { title: "Advise a small clinic on security spending", minutes: "2-3" },
    architect: { title: "Fix a flawed system design", minutes: "2" },
    pentest: { title: "Test a school portal (with permission)", minutes: "2-3" },
    dfir: { title: "Rebuild a ransomware timeline", minutes: "2-3" },
    cloudappsec: { title: "Review code before it ships", minutes: "2" },
    research: { title: "Break a classical cipher", minutes: "2-3" }
  };
})();
