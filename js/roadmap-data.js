/* Roadmap content per role. Curated by hand on purpose: the AI ranks and
 * explains, but it never invents certifications, degrees or courses.
 * Cost tiers: free | $ (under US$150) | $$ (US$150-500) | $$$ (over US$500).
 * Prices shift and vary by country; the app tells students to check. */
window.CP = window.CP || {};

CP.COST_TIERS = {
  free: { label: "Free", desc: "No cost" },
  "$": { label: "Low cost", desc: "Under US$150" },
  "$$": { label: "Mid cost", desc: "US$150 to 500" },
  "$$$": { label: "High cost", desc: "Over US$500, usually employer-paid" }
};

CP.STAGES = [
  { id: "hs", label: "Now (school or before uni)", note: "Free resources only. Build habits and curiosity, don't spend money on exams yet." },
  { id: "uni1", label: "University, years 1-2", note: "Get the IT and networking basics solid. One foundation cert at most." },
  { id: "uni3", label: "University, years 3-4", note: "Time for one entry-level security cert and one role-specific credential, ideally before you apply for graduate jobs." },
  { id: "later", label: "After you're working (don't buy as a student)", note: "These need years of paid experience or are normally paid for by an employer." }
];

/* Shared items reused across roles. */
const C = {
  picoctf: { url: "https://picoctf.org/", name: "picoCTF", by: "Carnegie Mellon University", cost: "free", kind: "Competition / practice", why: "Beginner-friendly hacking puzzles built for high school students. Year-round practice gym." },
  cyberpatriot: { localCompetition: true, name: "A school or national cyber competition", by: "Varies by country", cost: "free", kind: "Team competition", why: "Team-based defence competitions look great on a university application and teach you to secure Windows and Linux." },
  thmPre: { url: "https://tryhackme.com/", name: "TryHackMe 'Pre Security' path (free rooms)", by: "TryHackMe", cost: "free", kind: "Hands-on course", why: "Gentle intro to networking, Linux and how the web works. The free rooms are enough to start." },
  netacad: { url: "https://www.netacad.com/", name: "Cisco Networking Academy intro courses", by: "Cisco", cost: "free", kind: "Course", why: "Free self-paced courses on networking and cybersecurity basics with certificates of completion." },
  cs50: { url: "https://cs50.harvard.edu/x/", name: "CS50x or CS50P (Python)", by: "Harvard / edX", cost: "free", kind: "Course", why: "A rigorous, free introduction to programming. Python is the most useful language for security work." },
  isc2cc: { url: "https://www.isc2.org/certifications/cc", name: "ISC2 Certified in Cybersecurity (CC)", by: "ISC2", cost: "$$", kind: "Entry-level certification", why: "A broad beginner credential. ISC2's free 'One Million' programme ended in 2026, so check isc2.org for current pricing before you plan around it." },
  netplus: { url: "https://www.comptia.org/certifications/network", name: "CompTIA Network+ or Cisco CCNA", by: "CompTIA / Cisco", cost: "$$", kind: "Foundation certification", why: "Proves you understand networking, which almost every security role assumes. CCNA is harder and more respected for network-heavy jobs." },
  secplus: { url: "https://www.comptia.org/certifications/security", name: "CompTIA Security+", by: "CompTIA", cost: "$$", kind: "Entry-level certification", why: "The most commonly requested entry-level security cert in job ads. The new SY0-801 version launched in November 2026. Student discounts exist." },
  googleCert: { url: "https://www.coursera.org/professional-certificates/google-cybersecurity", name: "Google Cybersecurity Professional Certificate", by: "Google / Coursera", cost: "$", kind: "Course", why: "Practical intro with labs on Linux, SQL, SIEM tools and Python. Paid by monthly subscription; Coursera offers financial aid." },
  cysa: { url: "https://www.comptia.org/certifications/cybersecurity-analyst", name: "CompTIA CySA+", by: "CompTIA", cost: "$$", kind: "Role-specific certification", why: "Focused on detection and analysis. Good follow-up to Security+ for SOC roles." },
  btl1: { url: "https://www.securityblue.team/", name: "Blue Team Level 1 (BTL1)", by: "Security Blue Team", cost: "$$", kind: "Practical certification", why: "Hands-on exam where you actually investigate an incident. Respected by many SOC hiring managers." },
  splunk: { url: "https://www.splunk.com/en_us/training.html", name: "Splunk free training + Core Certified User", by: "Splunk", cost: "$", kind: "Tool certification", why: "SIEM tools are what SOC analysts use all day. The training is free; the exam is cheap." },
  sc200: { url: "https://learn.microsoft.com/credentials/certifications/security-operations-analyst/", name: "Microsoft SC-200 (Security Operations Analyst)", by: "Microsoft", cost: "$$", kind: "Tool certification", why: "Useful if employers near you use Microsoft Sentinel and Defender. Check job ads first." },
  cyberdefenders: { url: "https://cyberdefenders.org/", name: "CyberDefenders and Blue Team Labs Online", by: "Community platforms", cost: "free", kind: "Practice labs", why: "Free investigation challenges using real tools. Write-ups of these make good portfolio pieces." },
  ejpt: { url: "https://ine.com/", name: "eJPT (Junior Penetration Tester)", by: "INE", cost: "$$", kind: "Practical certification", why: "A hands-on, beginner-level pen testing exam. Good first offensive credential." },
  pnpt: { url: "https://tcm-sec.com/", name: "PNPT (Practical Network Penetration Tester)", by: "TCM Security", cost: "$$", kind: "Practical certification", why: "Full practical test including a written report and debrief, which mirrors the real job." },
  pentestplus: { url: "https://www.comptia.org/certifications/pentest", name: "CompTIA PenTest+", by: "CompTIA", cost: "$$", kind: "Certification", why: "Multiple-choice plus some practical questions. Asked for in some government and consulting jobs." },
  oscp: { url: "https://www.offsec.com/courses/pen-200/", name: "OSCP (OffSec Certified Professional)", by: "OffSec", cost: "$$$", kind: "Advanced practical certification", why: "Highly respected but hard and expensive. Most people take it after a year or two of experience, often with employer funding." },
  portswigger: { url: "https://portswigger.net/web-security", name: "PortSwigger Web Security Academy", by: "PortSwigger", cost: "free", kind: "Hands-on course", why: "The best free resource for learning web application security, with hundreds of labs." },
  htb: { url: "https://www.hackthebox.com/", name: "Hack The Box / TryHackMe offensive paths", by: "Hack The Box / TryHackMe", cost: "$", kind: "Practice labs", why: "Legal practice machines. Free tiers exist; a low monthly subscription unlocks more." },
  iso27001: { url: "https://www.iso.org/standard/27001", name: "ISO/IEC 27001 Foundation (or Lead Implementer later)", by: "Various accredited training bodies", cost: "$$", kind: "Standards certification", why: "ISO 27001 is the most common security standard GRC teams work with. Foundation level is enough for a graduate." },
  nistCsf: { url: "https://www.nist.gov/cyberframework", name: "NIST Cybersecurity Framework and Privacy Framework (self-study)", by: "NIST", cost: "free", kind: "Self-study", why: "Free official documents that many companies follow. Reading them is real GRC preparation." },
  cisa: { url: "https://www.isaca.org/credentialing", name: "ISACA CISA / CRISC / CISM", by: "ISACA", cost: "$$$", kind: "Senior certification", why: "Well known in audit and risk, but full certification needs several years of relevant work experience." },
  cissp: { url: "https://www.isc2.org/certifications/cissp", name: "ISC2 CISSP", by: "ISC2", cost: "$$$", kind: "Senior certification", why: "Requires five years of paid security experience. Asked for in senior and architect roles. Don't take it as a graduate." },
  awsCp: { url: "https://aws.amazon.com/certification/", name: "AWS Cloud Practitioner or Azure AZ-900", by: "AWS / Microsoft", cost: "$", kind: "Cloud foundation", why: "Cheap, broad intro to how a major cloud platform works." },
  awsSaa: { url: "https://aws.amazon.com/certification/", name: "AWS Solutions Architect Associate or Azure Administrator (AZ-104)", by: "AWS / Microsoft", cost: "$$", kind: "Cloud associate certification", why: "Shows you can actually build on a cloud platform, which cloud security teams expect." },
  sc900: { url: "https://learn.microsoft.com/credentials/certifications/security-compliance-and-identity-fundamentals/", name: "Microsoft SC-900 (Security, Compliance & Identity Fundamentals)", by: "Microsoft", cost: "$", kind: "Fundamentals certification", why: "Short, cheap intro to identity and security concepts in Microsoft cloud." },
  cloudSecSpec: { url: "https://aws.amazon.com/certification/", name: "AWS Security Specialty / Azure AZ-500 / CCSK", by: "AWS / Microsoft / Cloud Security Alliance", cost: "$$", kind: "Cloud security certification", why: "Specialist cloud security credentials. Better taken after real cloud experience." },
  owasp: { url: "https://owasp.org/www-project-top-ten/", name: "OWASP Top 10 and OWASP Juice Shop", by: "OWASP", cost: "free", kind: "Self-study / practice", why: "The standard list of web app risks, plus a deliberately vulnerable app to practise on legally." },
  bscp: { url: "https://portswigger.net/web-security/certification", name: "Burp Suite Certified Practitioner", by: "PortSwigger", cost: "$", kind: "Practical certification", why: "A cheap, hard, practical web security exam that AppSec teams respect." },
  boneh: { url: "https://www.coursera.org/learn/crypto", name: "Cryptography I", by: "Stanford (Dan Boneh) on Coursera", cost: "free", kind: "University course", why: "A real university-level crypto course you can audit for free." },
  cryptopals: { url: "https://cryptopals.com/", name: "Cryptopals challenges", by: "Community", cost: "free", kind: "Practice", why: "Programming challenges where you break real (old) crypto. Great preparation for research." },
  reu: { name: "Undergraduate research (e.g. REU programmes in the US, summer research schemes elsewhere)", by: "Universities / funding bodies", cost: "free", kind: "Research experience", why: "Usually paid. This counts far more than certificates for a research path." },
  forensicsCert: { url: "https://www.giac.org/", name: "GIAC GCFA / GCIH", by: "GIAC (SANS)", cost: "$$$", kind: "Advanced certification", why: "Highly regarded in DFIR. Very expensive, so normally paid for by an employer." },
  ccna: { url: "https://www.netacad.com/", name: "Cisco CCNA", by: "Cisco", cost: "$$", kind: "Networking certification", why: "Deep networking knowledge is the base architects build on." }
};

CP.ROADMAPS = {
  soc: {
    projects: [
      { title: "Build a home SIEM lab", detail: "Set up a free SIEM (Splunk Free, Elastic, or Wazuh) on an old laptop or free cloud credits. Send logs from a Windows and a Linux virtual machine and write three detection rules, such as repeated failed logins.", employers: "Proof you've used the actual tools. Interviewers will ask what you detected and why your rules work." },
      { title: "Investigate and write up 5 practice incidents", detail: "Work through Blue Team Labs Online or CyberDefenders challenges and publish short write-ups: what you saw, how you checked it, and your verdict.", employers: "Clear writing and a repeatable method. SOC tickets are judged on how well they explain your reasoning." },
      { title: "Automate a boring triage task in Python", detail: "Write a script that checks a list of IP addresses or file hashes against a free threat-intel API and outputs a summary. Put it on GitHub with a README.", employers: "Basic scripting. Analysts who automate the repetitive parts get noticed fast." },
      { title: "Phishing analysis case study", detail: "Take sample phishing emails (from public datasets, never real people's mail), analyse headers, links and attachments safely, and present your findings as a one-page report.", employers: "Phishing is one of the most common alert types you'll handle. Shows you can do the full loop end to end." }
    ],
    degree: {
      primary: "Bachelor's in Cyber Security, Information Technology, or Computer Science",
      why: "Any of these works for SOC. IT and Cyber Security degrees tend to include more networking and systems, which you'll use daily.",
      majors: ["Cyber Security", "Information Technology (networking or security stream)"],
      minors: ["Networking", "Data Analytics"],
      electives: ["Computer Networks", "Operating Systems (Linux and Windows administration)", "Scripting with Python", "Databases and SQL", "Incident Response", "Technical Writing"]
    },
    advanced: {
      masters: ["MS in Cyber Security (Security Operations or Threat Intelligence track)", "MS in Data Science with a security focus"],
      phd: ["Machine learning for intrusion detection", "Reducing false positives and automating alert triage", "Threat intelligence modelling and sharing", "Human factors in security operations"]
    },
    certs: {
      hs: [C.thmPre, C.picoctf, C.cyberpatriot, C.netacad],
      uni1: [C.googleCert, C.netplus, C.isc2cc],
      uni3: [C.secplus, C.splunk, C.btl1, C.cysa, C.cyberdefenders],
      later: [C.sc200, C.forensicsCert, C.cissp]
    }
  },
  grc: {
    projects: [
      { title: "Risk register for a real-ish small business", detail: "Pick a type of small business (a dental clinic, a café with online orders). List 10 to 15 risks, rate likelihood and impact, and propose controls with rough costs.", employers: "This is literally the job. Shows you can think in trade-offs, not just 'fix everything'." },
      { title: "Map a company to a framework", detail: "Take the NIST Cybersecurity Framework or ISO 27001 Annex A and do a mock gap assessment for your fictional business: which controls exist, which are missing, what to fix first.", employers: "Familiarity with the frameworks employers use, and the ability to turn them into a practical plan." },
      { title: "Write three readable policies", detail: "Draft an acceptable use policy, a password/MFA policy and an incident reporting procedure that a non-technical employee could follow. Keep each to two pages.", employers: "Plain-language writing. Many GRC candidates write policies nobody reads; yours should be usable." },
      { title: "Privacy law comparison brief", detail: "Compare how two privacy laws (for example GDPR and a US state law, or your country's law) treat student data. Present it as a short slide deck.", employers: "Shows you can read regulations and explain them to decision-makers, a core GRC skill." }
    ],
    degree: {
      primary: "Bachelor's in Cyber Security or Information Systems",
      why: "You want enough technical depth to understand what you're assessing, plus business or legal knowledge to speak management's language. A business degree with a security minor also works.",
      majors: ["Cyber Security", "Information Systems"],
      minors: ["Business Management", "Law or Legal Studies", "Accounting (useful for IT audit)"],
      electives: ["Risk Management", "Information Privacy Law", "IT Auditing", "Business Continuity Planning", "Technical and Professional Writing", "Networking Fundamentals"]
    },
    advanced: {
      masters: ["MS in Cyber Security Management or Information Assurance", "MBA with an IT or risk concentration", "LLM or JD in technology law (for the legal route)"],
      phd: ["Quantitative cyber risk modelling", "Security economics and cyber insurance", "Privacy regulation and policy design", "Human and organisational factors in security compliance"]
    },
    certs: {
      hs: [C.cyberpatriot, C.netacad, C.nistCsf],
      uni1: [C.googleCert, C.isc2cc],
      uni3: [C.secplus, C.iso27001, C.sc900],
      later: [C.cisa, C.cissp]
    }
  },
  architect: {
    projects: [
      { title: "Build and secure a small network at home", detail: "Use virtual machines or a cheap router to create separate network zones (home, guest, lab), add firewall rules between them, and document why each rule exists.", employers: "Hands-on understanding of segmentation, the foundation of most architecture decisions." },
      { title: "Deploy a small app to the cloud, then harden it", detail: "Host a simple web app on AWS or Azure free tier. Then add MFA, least-privilege roles, encrypted storage and logging. Write up the before-and-after design.", employers: "Cloud fluency and the habit of thinking about security at design time." },
      { title: "Threat model a well-known app", detail: "Draw a data-flow diagram of something like a school learning platform, list threats using STRIDE, and propose controls for the top five.", employers: "Threat modelling is a core architect skill. Diagrams plus reasoning are exactly what design reviews look like." },
      { title: "Infrastructure as code with security checks", detail: "Define your cloud setup in Terraform, add a free scanner such as Checkov to your GitHub Actions pipeline, and fix what it flags.", employers: "Modern architecture is written as code. Shows you can make security repeatable." }
    ],
    degree: {
      primary: "Bachelor's in Computer Science, Software Engineering, or Cyber Security with a strong systems focus",
      why: "Architects need broad technical depth. Pick a degree heavy on networks, operating systems and distributed systems, then add cloud.",
      majors: ["Computer Science", "Computer or Software Engineering", "Cyber Security (systems stream)"],
      minors: ["Cloud Systems", "Networking"],
      electives: ["Computer Networks", "Operating Systems", "Distributed Systems", "Cloud Computing", "Identity and Access Management", "Applied Cryptography"]
    },
    advanced: {
      masters: ["MS in Computer Science (systems and security)", "MS in Cloud Computing or Cyber Security Engineering"],
      phd: ["Zero-trust architecture design and evaluation", "Formal verification of system designs", "Secure distributed and cloud systems", "Hardware and supply-chain security"]
    },
    certs: {
      hs: [C.thmPre, C.netacad, C.cs50],
      uni1: [C.ccna, C.awsCp],
      uni3: [C.secplus, C.awsSaa],
      later: [C.cloudSecSpec, C.cissp]
    }
  },
  pentest: {
    projects: [
      { title: "Documented CTF write-ups", detail: "Solve picoCTF, TryHackMe or Hack The Box challenges and publish clear write-ups (only for retired or allowed challenges). Aim for 10 good ones over time.", employers: "Your method and your writing. A tidy write-up proves you can produce a client report." },
      { title: "Build your own vulnerable lab", detail: "Set up deliberately vulnerable targets like OWASP Juice Shop or Metasploitable in an isolated virtual network. Test them and write a full mock pen test report with severity ratings and fixes.", employers: "Report writing and understanding of severity. Clients pay for the report, not the hack." },
      { title: "Write a small security tool", detail: "Create a Python tool, for example a simple port scanner or a script that checks a website's security headers. Document it and put it on GitHub.", employers: "Coding ability. Testers who can script their own tools work faster and stand out." },
      { title: "Responsible disclosure or bug bounty attempt", detail: "Once you're 18 (most programmes require it) and comfortable, try a bug bounty programme that clearly allows testing. Follow its rules exactly.", employers: "Real-world experience plus proof you respect scope and ethics. Even a low-severity valid finding counts." }
    ],
    degree: {
      primary: "Bachelor's in Computer Science or Cyber Security",
      why: "Pen testers need to understand how software, networks and operating systems really work. CS gives the strongest base for web and application testing.",
      majors: ["Computer Science", "Cyber Security"],
      minors: ["Networking", "Software Development"],
      electives: ["Web Development", "Secure Coding", "Operating Systems", "Computer Networks", "Ethical Hacking / Offensive Security", "Databases"]
    },
    advanced: {
      masters: ["MS in Cyber Security (offensive security track)", "MS in Computer Science (systems security)"],
      phd: ["Automated vulnerability discovery and fuzzing", "Program analysis", "Adversarial machine learning", "Exploit mitigations and memory safety"]
    },
    certs: {
      hs: [C.picoctf, C.thmPre, C.cs50, C.cyberpatriot],
      uni1: [C.netplus, C.htb, C.portswigger],
      uni3: [C.secplus, C.ejpt, C.pnpt, C.pentestplus],
      later: [C.oscp, C.bscp]
    }
  },
  dfir: {
    projects: [
      { title: "Memory and disk forensics case studies", detail: "Download public practice images (for example from CyberDefenders or the Digital Corpora collection) and analyse them with free tools like Autopsy and Volatility. Write up what you found and how.", employers: "Familiarity with standard tools and a careful, documented process." },
      { title: "Incident timeline reconstruction", detail: "Take a practice dataset with logs from several systems and build a detailed timeline from first access to impact. Present it as a one-page visual plus notes.", employers: "Timeline building is the heart of incident response. Shows you can join clues across sources." },
      { title: "Write an incident response playbook", detail: "Draft a ransomware or phishing response playbook for a small company: who does what, in what order, and what evidence to keep.", employers: "Shows you understand containment, communication and evidence handling, not just tools." },
      { title: "Automate evidence parsing", detail: "Write a Python script that parses a log type (for example Windows event logs exported to CSV) and highlights suspicious events. Share on GitHub.", employers: "Scripting saves hours in real investigations. Employers value analysts who can handle large data." }
    ],
    degree: {
      primary: "Bachelor's in Cyber Security or Digital Forensics",
      why: "Some universities offer a Digital Forensics major. If not, Cyber Security or CS with forensics electives works.",
      majors: ["Cyber Security", "Digital Forensics"],
      minors: ["Criminal Justice or Law", "Data Analytics"],
      electives: ["File Systems and Operating System Internals", "Computer Networks", "Malware Analysis", "Incident Response", "Evidence and Cyber Law", "Scripting with Python"]
    },
    advanced: {
      masters: ["MS in Digital Forensics", "MS in Cyber Security (incident response track)"],
      phd: ["Memory forensics", "Detecting anti-forensics techniques", "Cloud and IoT forensics", "Attack attribution and threat intelligence modelling"]
    },
    certs: {
      hs: [C.picoctf, C.thmPre, C.cyberpatriot],
      uni1: [C.googleCert, C.netplus, C.cyberdefenders],
      uni3: [C.secplus, C.btl1, C.cysa],
      later: [C.forensicsCert, C.cissp]
    }
  },
  cloudappsec: {
    projects: [
      { title: "Secure a web app you built yourself", detail: "Build a small web app with login, then review it against the OWASP Top 10. Fix what you find and document each fix in the README.", employers: "That you can code and think about security at the same time, which is the job." },
      { title: "Add security scanning to a CI pipeline", detail: "Use GitHub Actions to run free tools (for example Semgrep for code, Trivy for containers, a secret scanner) on every push. Triage the findings and explain which ones are false positives.", employers: "DevSecOps experience. Triaging scanner noise is a real day-to-day task." },
      { title: "Cloud misconfiguration lab", detail: "Deploy intentionally vulnerable cloud labs (such as CloudGoat or flaws.cloud) in your own account, exploit them safely, then write the fix in Terraform.", employers: "Understanding of real cloud mistakes like public storage and over-broad permissions." },
      { title: "Contribute to an open-source security project", detail: "Fix a small bug or improve docs in an OWASP or other open-source security tool.", employers: "Collaboration on real code with code review, which looks great next to coursework." }
    ],
    degree: {
      primary: "Bachelor's in Computer Science or Software Engineering",
      why: "You need to be a capable developer first. Add security through a minor or electives.",
      majors: ["Computer Science", "Software Engineering"],
      minors: ["Cyber Security", "Cloud Computing"],
      electives: ["Secure Software Development", "Web Application Security", "Cloud Computing", "DevOps and CI/CD", "Databases", "Distributed Systems"]
    },
    advanced: {
      masters: ["MS in Computer Science (software security)", "MS in Cyber Security Engineering or Cloud Computing"],
      phd: ["Software supply-chain security", "Static and dynamic program analysis", "Formal verification of software", "Security of AI systems and adversarial AI"]
    },
    certs: {
      hs: [C.cs50, C.thmPre, C.picoctf],
      uni1: [C.awsCp, C.owasp, C.portswigger],
      uni3: [C.secplus, C.awsSaa, C.bscp],
      later: [C.cloudSecSpec, C.oscp]
    }
  },
  research: {
    projects: [
      { title: "Cryptopals challenges, written up", detail: "Work through the Cryptopals sets in Python and explain each attack in a blog post or notebook.", employers: "Shows you can turn theory into working code and explain why an attack works." },
      { title: "Replicate a published paper", detail: "Pick a well-known, approachable security paper and try to reproduce one result. Document what matched and what didn't.", employers: "Reproducing work is the first step of research. Supervisors and admissions panels look for this." },
      { title: "Undergraduate research project", detail: "Email professors whose work interests you and ask to join a project. Aim for a poster or workshop paper by final year.", employers: "For PhD admissions and research labs, this matters more than anything else on the list." },
      { title: "Maths or security competitions", detail: "Take part in maths olympiads, CTFs with crypto categories, or programming contests.", employers: "Evidence of strong problem solving under pressure." }
    ],
    degree: {
      primary: "Bachelor's in Computer Science or Mathematics (a double major or minor in the other is ideal)",
      why: "Research, especially cryptography, needs heavy maths. CS with a maths minor or maths with a CS minor both work well.",
      majors: ["Computer Science", "Mathematics"],
      minors: ["Mathematics (number theory, abstract algebra)", "Computer Science"],
      electives: ["Cryptography", "Discrete Mathematics", "Abstract Algebra", "Number Theory", "Probability and Statistics", "Algorithms and Complexity", "Machine Learning"]
    },
    advanced: {
      masters: ["MS in Computer Science or Mathematics with a security or cryptography focus (often folded into a PhD in the US)"],
      phd: ["Post-quantum cryptography", "Zero-knowledge proofs and privacy-enhancing technology", "Formal verification of cryptographic protocols", "Adversarial AI security", "Side-channel analysis"]
    },
    certs: {
      hs: [C.picoctf, C.cs50],
      uni1: [C.boneh, C.cryptopals],
      uni3: [C.reu],
      later: []
    }
  }
};
