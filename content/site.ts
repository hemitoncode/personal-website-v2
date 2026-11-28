export type InlinePart =
  | { kind: "text"; value: string }
  | { kind: "link"; value: string; href: string };

export type SiteLink = {
  title: string;
  href: string;
  note?: string;
};

export const siteName = "Hemit Patel";

export const bioParagraphs: InlinePart[][] = [
  [
    {
      kind: "text",
      value:
        "Hemit Patel is a Toronto-based engineer and AI consultant working at the intersection of artificial intelligence, automation, and software engineering.",
    },
  ],
  [
    {
      kind: "text",
      value:
        "At Ascendance Foundry, an AI-native consulting firm in Toronto, he works on designing principles for managing and deploying AI agents in the workplace. As the youngest hire on the team, he explores how organizations can move beyond AI experimentation toward systems that deliver measurable, lasting value.",
    },
  ],
  [
    {
      kind: "text",
      value:
        "Outside of consulting, Hemit does social media UGC for Magic Hour, a YC startup.",
    },
  ],
  [
    {
      kind: "text",
      value:
        "His interests span AI agents, intelligent automation, software engineering, and the broader implications of putting increasingly capable systems into everyday workflows.",
    },
  ],
  [
    { kind: "text", value: "He shares his thinking and projects on X as " },
    { kind: "link", value: "@hemitoncode", href: "https://x.com/hemitoncode" },
    { kind: "text", value: ", where he has been writing since June 2024." },
  ],
];

export const essays: SiteLink[] = [
  {
    title:
      "How the Entry-Level Worker Survives in an AI-enabled Economy: The Apprenticeship Model",
    href: "https://x.com/hemitoncode/status/2126701234279084514",
    note: "2026",
  },
  {
    title: "Profit vs. Cost Centres: How AI Reshapes the Economics of Work",
    href: "https://x.com/i/article/2125220660267900928",
    note: "2026",
  },
  {
    title: "Self-Attention Multiplied: Multi-Head Attention",
    href: "https://x.com/hemitoncode/status/2126062044814131645",
    note: "2026",
  },
  {
    title: "Code is Cheap, Correctness is Expensive",
    href: "https://x.com/hemitoncode/status/2126061521897938985",
    note: "2026",
  },
  {
    title: "The Cost of the Speed From AI",
    href: "https://x.com/hemitoncode/status/2126060940420387184",
    note: "2026",
  },
];

export const notes: SiteLink[] = [
  {
    title: "We call them replaced.",
    href: "https://x.com/hemitoncode/status/2125785224441405935",
    note: "X",
  },
  {
    title:
      "The only way to convince programmers to stop working is to relate it to CS theory.",
    href: "https://x.com/hemitoncode/status/2125782317071523999",
    note: "X",
  },
  {
    title: "Our healthcare system needs reform. Immediately.",
    href: "https://x.com/hemitoncode/status/2125761558722863157",
    note: "X",
  },
  {
    title: "Opus 5.5 Anthropic models are way more ascended.",
    href: "https://x.com/hemitoncode/status/2125750358366728439",
    note: "X",
  },
  {
    title: "I got my job from a LinkedIn cold DM. Ask for what you want.",
    href: "https://x.com/hemitoncode/status/2125750196352999553",
    note: "X",
  },
];

export const elsewhere: SiteLink[] = [
  { title: "Posts", href: "https://x.com/hemitoncode" },
  { title: "LinkedIn", href: "https://www.linkedin.com/in/hemitvpatel/" },
  { title: "GitHub", href: "https://github.com/hemitoncode" },
  { title: "Email", href: "mailto:hemit.patel.ca@gmail.com" },
];