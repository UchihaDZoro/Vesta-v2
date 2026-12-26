/** All site copy lives here so it can be reviewed and updated in one place. */

export const COMPANY = {
  legal: "Vesta Technologies Private Limited",
  email: "vesta.wearables@gmail.com",
  linkedin: "https://www.linkedin.com/company/vesta-wearables/",
};

export const NAV = [
  { label: "Intelligence", href: "#intelligence" },
  { label: "Product", href: "#product" },
  { label: "How it works", href: "#how" },
  { label: "Inside", href: "#inside" },
  { label: "Progress", href: "#progress" },
  { label: "Team", href: "#team" },
];

export const MARQUEE = [
  "One press SOS",
  "Fall and impact detection",
  "Live location to trusted contacts",
  "Audio evidence capture",
  "Discreet camera",
  "Voice assistant",
  "Haptic alerts",
  "Open ear audio",
  "Type C charging",
  "Designed in India",
];

/** Source: NCRB, Crime in India 2023 (released 2025). */
export const PROBLEM = {
  cases: 448211,
  perDay: 1228,
  rate: 66.2,
  source: "NCRB, Crime in India 2023",
};

export type Feature = {
  id: string;
  title: string;
  body: string;
  /** hotspot position on the line art, in its 800 x 340 viewBox */
  at: [number, number];
};

export const FEATURES: Feature[] = [
  {
    id: "sos",
    title: "One press SOS",
    body: "A dedicated button on the temple. One press alerts trusted contacts with live location and starts recording, without reaching for a phone.",
    at: [33, 104],
  },
  {
    id: "camera",
    title: "Discreet camera",
    body: "A small front camera at the bridge can capture what is happening when an alert is raised, to support evidence later.",
    at: [400, 103],
  },
  {
    id: "mics",
    title: "Dual microphones",
    body: "Two microphones in the brow pick up the wearer's voice for the assistant and record clear audio during an incident.",
    at: [157, 103],
  },
  {
    id: "sense",
    title: "Fall and impact sensing",
    body: "A motion sensor watches for sudden falls or impacts and can raise an alert on its own if the wearer cannot.",
    at: [643, 103],
  },
  {
    id: "haptics",
    title: "Silent haptic feedback",
    body: "Small vibration motors in each temple confirm that an alert went out, silently, so nobody nearby needs to know.",
    at: [767, 104],
  },
  {
    id: "lens",
    title: "Everyday frames",
    body: "All electronics sit inside the brow and two slim temples, so VESTA looks and wears like a normal pair of glasses.",
    at: [220, 205],
  },
];

export const STEPS = [
  {
    n: "01",
    title: "It notices",
    body: "Voice and movement are read for signs of distress. A press on the temple, or a sudden fall, raises an alert straight away.",
  },
  {
    n: "02",
    title: "It weighs the risk",
    body: "Location, movement, physiological and contextual signals are combined into one picture of how safe the moment is.",
  },
  {
    n: "03",
    title: "Your circle is with you",
    body: "Trusted contacts get your live location and journey, and recording starts so there is a record of what happened.",
  },
];

/** The intelligence VESTA is being built around. These are features in development. */
export const AI_FEATURES = [
  { id: "distress", title: "Distress detection", body: "Identifies potential distress through voice and behavioural signals." },
  { id: "multimodal", title: "Multimodal risk assessment", body: "Combines location, movement, physiological and contextual signals." },
  { id: "predictive", title: "Predictive risk analysis", body: "Identifies potentially unsafe situations before they escalate." },
  { id: "routes", title: "Safer routes, smarter areas", body: "Suggests routes from safety related context, and assesses the risks tied to a place." },
  { id: "journey", title: "Every journey, shared", body: "Live journey tracking, ETA and check-ins, predictive alerts along the way, and Travel Together for people on similar routes." },
];

export const SPECS = [
  { k: "Processor", v: "ESP32 S3 with WiFi and Bluetooth LE 5" },
  { k: "Sensing", v: "Six axis motion sensor and ambient light sensor" },
  { k: "Audio", v: "Two microphones and two open ear speakers" },
  { k: "Camera", v: "Front facing, at the bridge" },
  { k: "Feedback", v: "Two haptic motors" },
  { k: "Controls", v: "SOS, power, assistant and volume" },
  { k: "Power", v: "250 mAh LiPo cell, Type C charging, fuel gauge" },
  { k: "Battery life", v: "3 to 5 days standby, 2 to 4 hours of audio (estimate)" },
];

export type Phase = { title: string; body: string; status: "done" | "now" | "next" };

export const PHASES: Phase[] = [
  { title: "Research and concept", body: "Studying the problem and shaping the first concept for safety built into eyewear.", status: "done" },
  { title: "Working bench prototype", body: "SOS, location sharing and audio capture running on a breadboard, paired with our own phone app.", status: "done" },
  { title: "Companion app", body: "Android app with SOS, trusted contacts, incident reports and evidence export, tested with the prototype.", status: "done" },
  { title: "Custom electronics", body: "Two slim circuit boards designed to fit inside the temples, with all design checks passed and ready for fabrication.", status: "done" },
  { title: "First wearable build", body: "Fabricating and assembling the boards, then fitting them into the first full pair of glasses.", status: "now" },
  { title: "Field trials", body: "Testing with real users for comfort, battery life and alert reliability, then refining the design.", status: "next" },
  { title: "Pilot programme", body: "Small pilots with early partners and institutions ahead of a wider launch.", status: "next" },
];

export const TEAM = [
  {
    name: "Nancy Srivastava",
    role: "Cofounder, Director and CEO",
    photo: "/media/team-nancy.webp",
    bio: "Leads strategy, partnerships and operations, and the vision for who VESTA serves and how it reaches them.",
    linkedin: "https://www.linkedin.com/in/nancy-srivastava-2k05/",
  },
  {
    name: "Gulamgaush Pathan",
    role: "Cofounder, Director and CTO",
    photo: "/media/team-gulamgaush.webp",
    bio: "Leads hardware, firmware and the app, from the bench prototype to the custom electronics inside the frame.",
    linkedin: "https://www.linkedin.com/in/gulamgaush-pathan/",
  },
];

export const FAQ = [
  {
    q: "What is VESTA?",
    a: "VESTA is a pair of AI smart glasses built for personal safety. They look like everyday glasses, and they let the wearer call for help with one press, or automatically after a fall, while recording evidence.",
  },
  {
    q: "Do the glasses need a phone?",
    a: "Yes. The glasses connect to the VESTA app over Bluetooth, and the app uses the phone's connection to message trusted contacts and share live location.",
  },
  {
    q: "What happens when I press SOS?",
    a: "Your trusted contacts get an alert with a live location link, audio recording starts, and the incident is saved in the app with the time and place. A short vibration confirms that the alert went out.",
  },
  {
    q: "Is the camera always recording?",
    a: "No. VESTA is designed to capture only when an alert is raised or when you choose to. Privacy for the wearer and the people around them is a design requirement, not an afterthought.",
  },
  {
    q: "How long does the battery last?",
    a: "Our current estimate is 3 to 5 days on standby and 2 to 4 hours of continuous audio from a 250 mAh battery. We will confirm real figures during field trials.",
  },
  {
    q: "When can I buy a pair?",
    a: "VESTA is in development. The bench prototype and app work today, and the first wearable build is under way. Leave your details below and we will keep you posted on pilots and launch.",
  },
  {
    q: "How can investors or partners get involved?",
    a: "We are speaking with investors, institutions and pilot partners. Use the form below and choose the relevant category, and a founder will reply personally.",
  },
];

export const CATEGORIES = ["Investor", "Partnership", "Pilot programme", "Press", "General"] as const;
