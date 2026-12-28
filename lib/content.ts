export type ProductKey = "hydra" | "antiphon";
export type PageKey = "home" | ProductKey;

export const SITE = {
  name: "GNZK",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://gnzk.dev",
  email: "contact@gnzk.dev",
  github: "https://github.com/GNZK-DEV",
  description:
    "Independent software studio building practical, privacy-first tools for testing, automation and running AI on your own hardware.",
};

export const LINKS = {
  antiphonSite: "https://gnzk-dev.github.io/Antiphon-PublicPreview/",
  antiphonGithub: "https://github.com/GNZK-DEV/Antiphon-PublicPreview",
  hydraSite: "https://gnzk-dev.github.io/hydra-ai/",
  hydraGithub: "https://github.com/GNZK-DEV/hydra-ai",
  github: "https://github.com/GNZK-DEV",
  film: "https://github.com/user-attachments/assets/f6307c38-7d98-46d1-93a1-812855785e54",
};

export const PRINCIPLES = [
  {
    title: "Practical",
    text: "Tools that solve one problem well and stay out of the way.",
  },
  {
    title: "Private by design",
    text: "Your data stays on your hardware. No telemetry, no accounts you do not need.",
  },
  {
    title: "Independent",
    text: "Built and maintained by a small studio, not a committee.",
  },
];

export const PRODUCTS: Record<
  ProductKey,
  {
    name: string;
    tag: string;
    headline: string;
    sub: string;
    accent: string;
    accentSoft: string;
    page: string;
    href: string;
  }
> = {
  hydra: {
    name: "HYDRA",
    tag: "AI infrastructure",
    headline: "Your own AI hub on hardware you already own.",
    sub: "One gateway in front of free tiers or a local model. Run it on a Raspberry Pi, a laptop or an Android phone.",
    accent: "#25D9B4",
    accentSoft: "#7C8CFF",
    page: "/hydra",
    href: "/hydra",
  },
  antiphon: {
    name: "Antiphon",
    tag: "Android test automation",
    headline: "Real-device Android test automation.",
    sub: "Write scenarios in YAML, run MO and MT calls on real phones, and keep the evidence.",
    accent: "#E8A05C",
    accentSoft: "#F0C08A",
    page: "/antiphon",
    href: "/antiphon",
  },
};

export const GALLERY = [
  {
    id: "testcases-yaml",
    name: "testcases-yaml",
    title: "Test case editor with a live YAML preview",
    alt: "Antiphon Test Cases screen showing a streaming test case and its YAML preview.",
    caption: "Test cases are editable in a form or directly as YAML.",
    span: "wide",
    w: 1568,
    h: 881,
  },
  {
    id: "results-timeline",
    name: "results-timeline",
    title: "Execution results and event timeline",
    alt: "Antiphon Results screen with execution history, a PASS result and its timeline.",
    caption: "Every run keeps its outcome and a timestamped timeline.",
    span: "normal",
    w: 1568,
    h: 881,
  },
  {
    id: "night-run",
    name: "night-run",
    title: "Night Run configuration",
    alt: "Antiphon Night Run screen with a collection, count limit and deadline settings.",
    caption: "Queue a collection and let it run unattended.",
    span: "normal",
    w: 1568,
    h: 881,
  },
  {
    id: "results-logs",
    name: "results-logs",
    title: "Captured logs for a single run",
    alt: "Antiphon Results screen with the Logs tab selected for a test case run.",
    caption: "Logs sit next to the timeline, ready to inspect.",
    span: "wide",
    w: 1568,
    h: 881,
  },
  {
    id: "first-run-welcome",
    name: "first-run-welcome",
    title: "First-run welcome",
    alt: "Antiphon first-run welcome screen explaining the mobile test bench.",
    caption: "A guided first start on a clean machine.",
    span: "full",
    w: 1478,
    h: 918,
  },
];

export const ANTIPHON_CAPABILITIES = [
  {
    icon: "file" as const,
    title: "YAML scenarios",
    text: "Describe each test case in readable YAML, with reusable libraries and variants that stay easy to review.",
  },
  {
    icon: "phone" as const,
    title: "MO / MT calls",
    text: "Assign a caller and a receiver to exercise mobile-originated and mobile-terminated calls on real devices.",
  },
  {
    icon: "moon" as const,
    title: "Night Run",
    text: "Queue a collection, set a count or a deadline, and let Antiphon work through the night.",
  },
  {
    icon: "timeline" as const,
    title: "Evidence & timeline",
    text: "Every run keeps its result, logs, timestamped timeline events and exportable evidence.",
  },
];

export const HYDRA_CAPABILITIES = [
  {
    icon: "gateway" as const,
    title: "One gateway",
    text: "A single endpoint in front of every model and provider you connect, for your laptop, phone and other devices.",
  },
  {
    icon: "spark" as const,
    title: "Free tiers first",
    text: "Route everyday work through free tiers such as Groq, Gemini and OpenRouter before anything paid is involved.",
  },
  {
    icon: "chip" as const,
    title: "Local models welcome",
    text: "Run a local model on the same hub when privacy, offline access or independence matters.",
  },
  {
    icon: "shield" as const,
    title: "Paid only on request",
    text: "Paid APIs stay off unless you explicitly add them. Nothing is billed behind your back.",
  },
];
