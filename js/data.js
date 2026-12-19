/* Content for the Cyber Career Pathway app.
 * Everything a student reads lives here, so it can be reviewed and updated
 * without touching the app logic. Prices and exam versions change: re-check
 * the certification section at least once a year. Last reviewed: Dec 2026.
 */
window.CP = window.CP || {};

CP.DIMENSIONS = [
  { id: "investigative", label: "Investigative / Analytical", short: "Investigating",
    blurb: "You like finding out what actually happened, from clues and details." },
  { id: "systems", label: "Systems Design", short: "Building systems",
    blurb: "You think about how things fit together and how to make them hold up." },
  { id: "adversarial", label: "Adversarial / Offensive Thinking", short: "Thinking like an attacker",
    blurb: "You naturally look for loopholes and ask how something could be abused." },
  { id: "policy", label: "Policy, Risk & Communication", short: "Rules, risk and people",
    blurb: "You care about the rules, the trade-offs and explaining them to people." },
  { id: "research", label: "Research / Theoretical Depth", short: "Deep research",
    blurb: "You want to understand why something works, down to the theory." }
];

/* Each choice adds points to one or more dimensions (0-2 each). */
CP.SCENARIOS = [
  {
    id: "s1",
    title: "A suspicious text",
    situation: "You get a text: \"Your bank account is locked. Tap here to verify your details.\" What's the first thing you'd want to do?",
    choices: [
      { id: "a", text: "Look closely at the link and the sender number to work out whether it's fake.", dims: { investigative: 2 } },
      { id: "b", text: "Wonder how the scammer got my number and what they're really after.", dims: { adversarial: 2 } },
      { id: "c", text: "Warn my family and explain how to spot texts like this.", dims: { policy: 2 } },
      { id: "d", text: "Think about how the bank could set things up so fake messages are obvious.", dims: { systems: 2 } }
    ],
    openPrompt: "Why did you pick that one?"
  },
  {
    id: "s2",
    title: "Picking a file-sharing app",
    situation: "Your class needs an app to share project files. Everyone gets a job. Which one do you take?",
    choices: [
      { id: "a", text: "Read the privacy terms and figure out who can see what.", dims: { policy: 2 } },
      { id: "b", text: "Set up the folders and permissions so each group only sees its own work.", dims: { systems: 2 } },
      { id: "c", text: "Check, with the teacher's OK, whether one group could open another group's files.", dims: { adversarial: 2 } },
      { id: "d", text: "Find out how the app actually stores and protects the files behind the scenes.", dims: { research: 2, systems: 1 } }
    ],
    openPrompt: "How would you go about that job?"
  },
  {
    id: "s3",
    title: "Your game save disappeared",
    situation: "After an update, months of game progress are gone. What do you do?",
    choices: [
      { id: "a", text: "Dig through the game folder and forums and piece together exactly what happened.", dims: { investigative: 2 } },
      { id: "b", text: "Set up automatic backups so this can't wipe me out again.", dims: { systems: 2 } },
      { id: "c", text: "Try to make it happen again on purpose so I understand the bug.", dims: { adversarial: 1, research: 1, investigative: 1 } },
      { id: "d", text: "Write support a clear, calm report so they can fix it for everyone.", dims: { policy: 2 } }
    ],
    openPrompt: "What would you do after that?"
  },
  {
    id: "s4",
    title: "A free afternoon",
    situation: "Which of these sounds most like fun?",
    choices: [
      { id: "a", text: "An escape room where you hunt for clues.", dims: { investigative: 2 } },
      { id: "b", text: "Building something in Minecraft or with Lego that works exactly as planned.", dims: { systems: 2 } },
      { id: "c", text: "Finding loopholes in a board game's rules.", dims: { adversarial: 2 } },
      { id: "d", text: "A debate on a tricky topic.", dims: { policy: 2 } },
      { id: "e", text: "A hard maths or logic puzzle you can't let go of.", dims: { research: 2 } }
    ],
    openPrompt: null
  },
  {
    id: "s5",
    title: "Face-recognition cameras",
    situation: "Your school wants to put face-recognition cameras in the hallways. What's your first reaction?",
    choices: [
      { id: "a", text: "Who approved this, what do the rules say, and how long will they keep our faces?", dims: { policy: 2 } },
      { id: "b", text: "How could someone fool it, or misuse the footage?", dims: { adversarial: 2 } },
      { id: "c", text: "How accurate is face recognition really? I want to see the science.", dims: { research: 2 } },
      { id: "d", text: "Where does the data go, and who should be able to reach it?", dims: { systems: 2 } }
    ],
    openPrompt: "How would you approach this if the principal asked for your opinion?"
  },
  {
    id: "s6",
    title: "A friend's account got hacked",
    situation: "A classmate's account starts posting weird links in the group chat. You're the one people turn to. What do you focus on?",
    choices: [
      { id: "a", text: "Work out when it started and who clicked what.", dims: { investigative: 2 } },
      { id: "b", text: "Get their password changed now and tell everyone not to click anything.", dims: { investigative: 1, policy: 1 } },
      { id: "c", text: "Figure out how the attacker most likely got in.", dims: { adversarial: 2 } },
      { id: "d", text: "Get everyone in the group to turn on two-step login so it doesn't happen again.", dims: { systems: 2 } }
    ],
    openPrompt: null
  },
  {
    id: "s7",
    title: "How you like to work",
    situation: "Which kind of task do you get lost in, in a good way?",
    choices: [
      { id: "a", text: "Tracking down a clear answer that's hiding somewhere.", dims: { investigative: 2 } },
      { id: "b", text: "A long project I plan out and build piece by piece.", dims: { systems: 2 } },
      { id: "c", text: "Outsmarting something that's meant to stop me.", dims: { adversarial: 2 } },
      { id: "d", text: "Anything with people: writing, convincing, organising.", dims: { policy: 2 } },
      { id: "e", text: "An open question nobody has a good answer to yet.", dims: { research: 2 } }
    ],
    openPrompt: null
  },
  {
    id: "s8",
    title: "Six months to learn one thing",
    situation: "You get six months and a mentor. What do you want to get good at?",
    choices: [
      { id: "a", text: "Spotting the odd one out in huge piles of data.", dims: { investigative: 2 } },
      { id: "b", text: "How networks and cloud services connect and stay up.", dims: { systems: 2 } },
      { id: "c", text: "Legally breaking into practice systems in hacking competitions (CTFs).", dims: { adversarial: 2 } },
      { id: "d", text: "Privacy law and security standards, so I can advise a business.", dims: { policy: 2 } },
      { id: "e", text: "The maths behind encryption.", dims: { research: 2 } }
    ],
    openPrompt: "What draws you to it?"
  }
];

/* Words used by the local (no-AI) mode to read short written answers.
 * It's deliberately simple and the app says so to the student. */
CP.KEYWORDS = {
  investigative: ["clue", "evidence", "investigat", "figure out", "check", "detail", "trace", "pattern", "log", "what happened", "cause", "find out", "notice", "spot", "dig"],
  systems: ["build", "design", "set up", "setup", "organi", "structure", "system", "plan", "backup", "prevent", "network", "cloud", "architect", "automat", "fix it"],
  adversarial: ["hack", "break", "trick", "loophole", "bypass", "attacker", "exploit", "test", "outsmart", "weakness", "abuse", "fool", "get in", "vulnerab"],
  policy: ["rule", "law", "explain", "teach", "people", "privacy", "fair", "policy", "warn", "communicat", "team", "ethic", "risk", "consent", "permission", "help others"],
  research: ["math", "theory", "science", "prove", "proof", "research", "algorithm", "encrypt", "understand", "curious", "deep", "why it works", "how it works", "study", "accura"]
};

/* Role weights use the same five dimensions (0-1). */
CP.ROLES = {
  soc: {
    id: "soc",
    name: "SOC Analyst",
    longName: "Security Operations Centre (SOC) Analyst",
    weights: { investigative: 0.9, systems: 0.35, adversarial: 0.3, policy: 0.4, research: 0.05 },
    sim: "soc",
    oneLiner: "Watches alerts from across a company's systems and decides which ones are real.",
    dayToDay: "You spend shifts in a queue of alerts. Most turn out to be harmless, so the job is quick, careful sorting: check the evidence, dismiss the noise, escalate the few that matter, and write down what you found.",
    entryReality: "One of the most common ways into security. Many SOC analysts started in help desk or IT support, and internships help a lot. Some SOCs run night and weekend shifts.",
    realities: [
      "Alert fatigue is real. Most alerts are false alarms, and you still have to check each one properly.",
      "Shift work is common, including nights, weekends or holidays in 24/7 teams.",
      "Every ticket needs notes good enough for the next person to pick up, so there's a lot of writing."
    ]
  },
  grc: {
    id: "grc",
    name: "GRC Specialist",
    longName: "Governance, Risk & Compliance (GRC) Specialist",
    weights: { investigative: 0.25, systems: 0.3, adversarial: 0.1, policy: 1, research: 0.2 },
    sim: "grc",
    oneLiner: "Helps a business decide which risks to fix, which to accept, and proves it follows the rules.",
    dayToDay: "You work with people more than machines: interviewing teams, reading policies, mapping controls to standards like ISO 27001, and writing risk reports that managers can act on. Spreadsheets and meetings are a big part of it.",
    entryReality: "Entry-level GRC and IT audit jobs exist, often in consulting or audit firms with graduate programmes. Understanding the technical side well makes you stand out from candidates who only know the paperwork.",
    realities: [
      "Lots of documentation, evidence collection and spreadsheets, especially around audit season.",
      "You often have to push for changes you can't make yourself, which takes patience and diplomacy.",
      "Standards and laws change, so you keep re-reading long documents to stay current."
    ]
  },
  architect: {
    id: "architect",
    name: "Security Architect",
    longName: "Security Architect",
    weights: { investigative: 0.25, systems: 1, adversarial: 0.35, policy: 0.4, research: 0.3 },
    sim: "architect",
    oneLiner: "Designs how systems should be built so security is part of the plan from the start.",
    dayToDay: "You review designs before they're built, draw diagrams, pick controls such as MFA, segmentation and encryption, and argue for trade-offs with engineers and managers. Less hands-on keyboard work, more thinking and convincing.",
    entryReality: "This is not a graduate job. Architects usually have 7 to 10 years in IT, networking, cloud or software first. A realistic first job is cloud, network or systems engineer, or junior security engineer.",
    realities: [
      "You need years of hands-on experience before anyone hires you for this title.",
      "Much of the job is meetings, design reviews and writing documents that justify decisions.",
      "You rarely get the ideal design. You negotiate with budgets, deadlines and old systems."
    ]
  },
  pentest: {
    id: "pentest",
    name: "Penetration Tester",
    longName: "Penetration Tester / Ethical Hacker",
    weights: { investigative: 0.4, systems: 0.3, adversarial: 1, policy: 0.2, research: 0.3 },
    sim: "pentest",
    oneLiner: "Is hired, with written permission, to find weaknesses before real attackers do.",
    dayToDay: "You test an agreed set of systems for a fixed number of days, following a scope document. Much of the time goes on methodical checking that finds nothing, then writing a clear report that explains each finding and how to fix it.",
    entryReality: "Few true entry-level jobs, and competition is high. Most testers spend 1 to 3 years in IT, a SOC or software development first. Graduate schemes at security consultancies are the main exception.",
    realities: [
      "Report writing can take as long as the testing itself, and clients judge you on the report.",
      "Most tests are routine web apps and networks with tight deadlines, not dramatic break-ins.",
      "You have to keep studying constantly, often in your own time, to keep up with new techniques."
    ]
  },
  dfir: {
    id: "dfir",
    name: "DFIR Analyst",
    longName: "Digital Forensics & Incident Response (DFIR) Analyst",
    weights: { investigative: 1, systems: 0.2, adversarial: 0.45, policy: 0.2, research: 0.4 },
    sim: "dfir",
    oneLiner: "Works out what happened after a breach and helps the company recover.",
    dayToDay: "When an incident hits, you collect evidence such as logs, disk and memory images, build a timeline of what the attacker did, and advise on containment. Between incidents you build playbooks, practise, and write very detailed reports.",
    entryReality: "Junior DFIR roles exist at consultancies and larger companies, but many people start in a SOC first. Police forensics is a separate path with its own hiring rules.",
    realities: [
      "Incidents don't wait for business hours. On-call weeks and late nights happen.",
      "Evidence handling is slow and exact. One careless step can make findings unusable.",
      "Reports have to stand up to lawyers, insurers and executives, so writing matters a lot."
    ]
  },
  cloudappsec: {
    id: "cloudappsec",
    name: "Cloud / AppSec Engineer",
    longName: "Cloud Security / Application Security Engineer",
    weights: { investigative: 0.3, systems: 0.8, adversarial: 0.6, policy: 0.15, research: 0.3 },
    sim: "cloudappsec",
    oneLiner: "Finds and fixes security problems in code and cloud setups, working alongside developers.",
    dayToDay: "You review code and cloud configurations, run scanning tools in the build pipeline, triage what they find, and help developers fix issues without slowing them down. Writing code and automation is a big part of the job.",
    entryReality: "Usually reached from software development or cloud engineering. Being a solid developer or cloud engineer first is the realistic route; a few companies hire junior AppSec engineers straight from university.",
    realities: [
      "Scanning tools produce lots of false positives that you have to sort through.",
      "Developers have deadlines. You have to persuade, not order, and sometimes accept 'fix it next sprint'.",
      "Cloud services change constantly, so you keep relearning platforms you thought you knew."
    ]
  },
  research: {
    id: "research",
    name: "Security Researcher / Cryptographer",
    longName: "Cyber Security Researcher / Cryptographer",
    weights: { investigative: 0.4, systems: 0.3, adversarial: 0.4, policy: 0.1, research: 1 },
    sim: "research",
    oneLiner: "Studies problems nobody has solved yet, from new attack techniques to the maths behind encryption.",
    dayToDay: "Long stretches of reading papers, working through proofs or experiments, writing code to test an idea, and writing up results. Progress is slow and many ideas don't work out.",
    entryReality: "Research jobs in industry and universities usually expect a PhD, or a strong master's with published work. Undergraduate research experience matters far more here than certifications.",
    realities: [
      "Months of work can end in a result that doesn't pan out.",
      "Lots of reading and writing: papers, grant applications, peer reviews.",
      "The path is long. A PhD typically takes 4 to 6 years after a bachelor's degree."
    ]
  }
};

CP.ROLE_ORDER = ["soc", "grc", "architect", "pentest", "dfir", "cloudappsec", "research"];
