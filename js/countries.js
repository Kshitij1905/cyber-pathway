/* Country-specific study info. Universities are examples worth researching,
 * not rankings or endorsements. Programme names were checked in Dec 2026
 * but change often, so the site tells students to confirm on each uni's site.
 * tags: security = dedicated cyber degree, cs = strong computer science,
 *       forensics = digital forensics focus, business = good for GRC (business/law options),
 *       research = strong research / PhD route. */
window.CP = window.CP || {};

CP.ROLE_UNI_TAGS = {
  soc: ["security", "forensics", "cs"],
  grc: ["business", "security"],
  architect: ["cs", "security"],
  pentest: ["security", "cs"],
  dfir: ["forensics", "security"],
  cloudappsec: ["cs", "security"],
  research: ["research", "cs"]
};

CP.COUNTRIES = {
  AU: {
    name: "Australia",
    currency: { label: "A$", tiers: { "$": "under A$230", "$$": "A$230 to 750", "$$$": "over A$750" } },
    degreeNames: "Usually called a Bachelor of Cyber Security, Bachelor of Computer Science, or Bachelor of Information Technology with a cyber security major.",
    entry: "Entry is mostly by ATAR. Many universities also offer pathway or diploma routes if your ATAR falls short.",
    postgrad: "For a PhD in Australia you normally need an Honours year (or a research master's) after your bachelor's. Master of Cyber Security programs are common for career changers.",
    competition: { name: "CyberTaipan", by: "CSIRO", url: "https://cybertaipan.csiro.au/", why: "Australia's national team cyber defence competition for high school students." },
    tip: "Look for courses with industry placements or Work Integrated Learning. Australian employers value them highly.",
    unis: [
      { name: "Edith Cowan University (Perth)", program: "Bachelor of Science (Cyber Security)", tags: ["security", "forensics"] },
      { name: "Macquarie University (Sydney)", program: "Bachelor of Cyber Security", tags: ["security", "business"] },
      { name: "Deakin University (Melbourne/Geelong)", program: "Bachelor of Cyber Security", tags: ["security", "forensics"] },
      { name: "UNSW Sydney", program: "Computer Science with security courses; strong research groups", tags: ["cs", "research"] },
      { name: "Monash University (Melbourne)", program: "Information Technology or Computer Science with cyber security; cryptography research", tags: ["cs", "research", "business"] },
      { name: "University of Melbourne", program: "Computing and software pathways; strong research", tags: ["research", "cs"] }
    ]
  },
  IN: {
    name: "India",
    currency: { label: "₹", tiers: { "$": "under about ₹12,500", "$$": "about ₹12,500 to 42,000", "$$$": "over about ₹42,000" } },
    degreeNames: "Usually a B.Tech in Computer Science and Engineering (CSE), sometimes with a Cyber Security specialisation. A 3-year BCA or B.Sc Computer Science also works, often followed by a master's.",
    entry: "B.Tech admission is mostly through JEE Main (and JEE Advanced for IITs), or a university's own entrance exam.",
    postgrad: "M.Tech admissions usually go through GATE. IITs and IIITs also offer MS by Research and direct PhD routes, which suit the research track.",
    competition: null,
    tip: "Indian job ads often ask for certifications alongside the degree, so the certification plan below matters a lot. Internships during B.Tech are very valuable.",
    unis: [
      { name: "IIT Kanpur", program: "B.Tech CSE; home to the C3iHub cyber security research centre", tags: ["research", "cs"] },
      { name: "IIIT Hyderabad", program: "B.Tech CSE; strong research culture", tags: ["research", "cs"] },
      { name: "Amrita Vishwa Vidyapeetham", program: "B.Tech Computer Science and Engineering (Cyber Security)", tags: ["security", "cs"] },
      { name: "National Forensic Sciences University (Gandhinagar)", program: "B.Tech-M.Tech CSE (Cyber Security) and forensics programmes", tags: ["forensics", "security"] },
      { name: "VIT Vellore", program: "B.Tech CSE with an Information Security specialisation", tags: ["security", "cs", "business"] }
    ]
  },
  US: {
    name: "United States",
    currency: { label: "US$", tiers: { "$": "under $150", "$$": "$150 to 500", "$$$": "over $500" } },
    degreeNames: "Usually a BS in Cybersecurity, BS in Computer Science, or BS in Information Technology.",
    entry: "Admission is through each college's application (grades, essays, and sometimes SAT/ACT). Community college then transfer is a solid, cheaper route.",
    postgrad: "In the US you can often go straight from a bachelor's into a PhD, which is usually funded.",
    competition: { name: "CyberPatriot", by: "Air & Space Forces Association", url: "https://www.uscyberpatriot.org/", why: "The national high school cyber defence competition." },
    tip: "Look for colleges designated as a National Center of Academic Excellence in Cyber Defense (CAE-CD) by the NSA. Many offer scholarships such as CyberCorps.",
    unis: [
      { name: "Carnegie Mellon University", program: "Computer Science; CyLab security research (they also run picoCTF)", tags: ["research", "cs"] },
      { name: "Purdue University", program: "BS Cybersecurity; CERIAS research center", tags: ["security", "research", "forensics"] },
      { name: "Rochester Institute of Technology", program: "BS Cybersecurity", tags: ["security", "forensics"] },
      { name: "Northeastern University", program: "BS Cybersecurity with co-op work placements", tags: ["security", "business"] },
      { name: "University of Maryland", program: "Computer Science, plus the ACES cybersecurity honors program", tags: ["cs", "security", "business"] },
      { name: "Georgia Tech", program: "BS Computer Science; strong security research", tags: ["cs", "research"] }
    ]
  },
  GB: {
    name: "United Kingdom",
    currency: { label: "£", tiers: { "$": "under about £120", "$$": "about £120 to 400", "$$$": "over about £400" } },
    degreeNames: "Usually a BSc (Hons) Cyber Security, BSc Computer Science, or Computer Science with Cyber Security. Scottish degrees normally take 4 years.",
    entry: "Apply through UCAS. Entry is based on A-levels, Scottish Highers, or equivalent.",
    postgrad: "A one-year MSc is common. A PhD usually takes 3 to 4 years, often through a funded Centre for Doctoral Training.",
    competition: { name: "CyberFirst", by: "National Cyber Security Centre (NCSC)", url: "https://www.ncsc.gov.uk/cyberfirst", why: "Free courses, competitions and bursaries for UK students aged 11 to 17 and beyond." },
    tip: "Look for NCSC-certified degrees. The NCSC publishes the list on its website.",
    unis: [
      { name: "Royal Holloway, University of London", program: "Computer Science (Information Security); long-running Information Security Group", tags: ["research", "cs", "business"] },
      { name: "Lancaster University", program: "BSc Cyber Security", tags: ["security", "research"] },
      { name: "Abertay University (Dundee)", program: "BSc Ethical Hacking", tags: ["security"] },
      { name: "Edinburgh Napier University", program: "BEng Cybersecurity and Forensics", tags: ["forensics", "security"] },
      { name: "University of Birmingham", program: "Computer Science; strong security research", tags: ["cs", "research"] }
    ]
  },
  CA: {
    name: "Canada",
    currency: { label: "C$", tiers: { "$": "under about C$200", "$$": "about C$200 to 700", "$$$": "over about C$700" } },
    degreeNames: "Usually a BSc in Computer Science, a Bachelor of Information Technology, or a Bachelor of Computer Science with a security focus.",
    entry: "Admission is based on your high school grades in each province. College diploma then university transfer is also common.",
    postgrad: "A research master's (MSc/MASc) is the usual step before a PhD.",
    competition: { name: "CyberTitan", by: "ICTC", url: null, why: "Canada's national high school cyber defence competition." },
    tip: "Co-op programs, which alternate study with paid work terms, are a big advantage in Canada.",
    unis: [
      { name: "University of Waterloo", program: "Computer Science with co-op; Cybersecurity and Privacy Institute", tags: ["cs", "research"] },
      { name: "University of New Brunswick", program: "Computer Science; home to the Canadian Institute for Cybersecurity", tags: ["research", "security"] },
      { name: "Ontario Tech University", program: "Bachelor of IT in Networking and IT Security", tags: ["security", "forensics"] },
      { name: "Concordia University (Montreal)", program: "Computer Science; information systems security research", tags: ["cs", "business"] }
    ]
  },
  NZ: {
    name: "New Zealand",
    currency: { label: "NZ$", tiers: { "$": "under about NZ$250", "$$": "about NZ$250 to 850", "$$$": "over about NZ$850" } },
    degreeNames: "Usually a Bachelor of Computer Science or Bachelor of Science with a cyber security major.",
    entry: "Entry is based on University Entrance through NCEA (or equivalent).",
    postgrad: "An Honours year or master's is the normal route into a PhD.",
    competition: null,
    tip: "Many New Zealand security employers also hire from Australia, so the Australian options are worth a look too.",
    unis: [
      { name: "University of Waikato (Hamilton)", program: "Computer Science with a Cyber Security major", tags: ["security", "cs", "research"] },
      { name: "University of Auckland", program: "Computer Science; Master of Cyber Security", tags: ["cs", "research", "business"] }
    ]
  },
  OTHER: {
    name: "Somewhere else",
    currency: { label: "US$", tiers: { "$": "under US$150", "$$": "US$150 to 500", "$$$": "over US$500" } },
    degreeNames: "Look for a bachelor's in Cyber Security, Computer Science or Information Technology.",
    entry: "Check your country's university entrance rules and any national cyber security education programmes.",
    postgrad: "Master's and PhD routes vary a lot by country. Many students do a master's abroad.",
    competition: null,
    tip: "Check whether your government's cyber security agency recognises particular degrees. Several countries certify university programmes.",
    unis: []
  }
};

CP.COUNTRY_ORDER = ["AU", "IN", "US", "GB", "CA", "NZ", "OTHER"];

/* Guess the country from the browser's time zone. Nothing is sent anywhere. */
CP.detectCountry = function () {
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* ignore */ }
  if (tz.startsWith("Australia/")) return "AU";
  if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IN";
  if (tz === "Pacific/Auckland" || tz === "Pacific/Chatham") return "NZ";
  if (tz === "Europe/London" || tz === "Europe/Belfast") return "GB";
  const canada = ["Toronto", "Vancouver", "Edmonton", "Winnipeg", "Halifax", "St_Johns", "Regina", "Montreal", "Moncton", "Whitehorse", "Yellowknife", "Iqaluit", "Glace_Bay", "Goose_Bay", "Dawson_Creek", "Swift_Current"];
  if (tz.startsWith("America/") && canada.some(c => tz.endsWith(c))) return "CA";
  if (tz.startsWith("America/") || tz.startsWith("US/") || tz === "Pacific/Honolulu") {
    const notUS = /America\/(Mexico|Sao_Paulo|Argentina|Bogota|Lima|Santiago|Caracas|Havana|Panama|Guatemala|Costa_Rica|El_Salvador|Tegucigalpa|Managua|Montevideo|Asuncion|La_Paz|Guayaquil|Cancun|Monterrey|Merida|Tijuana|Hermosillo|Chihuahua|Matamoros|Santo_Domingo|Puerto_Rico|Jamaica|Barbados|Belize)/;
    return notUS.test(tz) ? "OTHER" : "US";
  }
  return "OTHER";
};

CP.unisForRole = function (countryId, roleId) {
  const c = CP.COUNTRIES[countryId];
  if (!c) return [];
  const tags = CP.ROLE_UNI_TAGS[roleId] || [];
  const score = u => Math.min(...u.tags.map(t => { const i = tags.indexOf(t); return i < 0 ? 99 : i; }));
  return c.unis.filter(u => score(u) < 99).sort((a, b) => score(a) - score(b)).slice(0, 4);
};
