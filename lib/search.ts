import { experience, profile, projects, writings } from "./content";

export type SearchHit = {
  title: string;
  href: string;
  displayUrl: string;
  snippet: string;
  keywords: string[];
  external?: boolean;
  sitelinks?: { label: string; href: string }[];
};

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "the",
  "of",
  "or",
  "for",
  "in",
  "on",
  "to",
  "with",
]);

const nameKeywords = ["hemit", "patel", "hemit patel", "about", "toronto"];

export const searchIndex: SearchHit[] = [
  {
    title: "Hemit Patel — Engineer in Toronto",
    href: "/search?q=Hemit+Patel#about",
    displayUrl: "https://hemitpatel.com",
    snippet:
      "Engineering at Ascendance Foundry. Previously software engineering at Miniswap (YC F25), and growth at Magic Hour (YC W24). Writes about AI and work, and builds software for students.",
    keywords: [
      ...nameKeywords,
      "engineer",
      "ascendance",
      "miniswap",
      "magic hour",
      "writing",
      "ai",
      "work",
    ],
    sitelinks: [
      { label: "Writing", href: "/search?q=writing" },
      { label: "Projects", href: "/search?q=projects" },
      { label: "DailySAT", href: "https://dailysat.tech" },
      { label: "Talem", href: "https://talem.org" },
      { label: "GitHub", href: profile.links.github },
      { label: "Contact", href: "/search?q=contact" },
    ],
  },
  ...projects.map((project) => ({
    title: `${project.name} — ${project.host}`,
    href: project.href,
    displayUrl: `https://${project.host}`,
    snippet: `${project.blurb} ${project.stat}. Built by Hemit Patel.`,
    keywords: [
      ...nameKeywords,
      "project",
      "projects",
      project.name.toLowerCase(),
      project.host,
      "student",
      ...(project.name === "DailySAT" ? ["sat"] : []),
    ],
    external: true,
  })),
  ...writings.map((piece) => ({
    title: piece.title,
    href: piece.href,
    displayUrl: "https://x.com › hemitoncode",
    snippet:
      "Writing by Hemit Patel on AI, work, and software. Open the essay on X.",
    keywords: [
      ...nameKeywords,
      "writing",
      "essay",
      "ai",
      "work",
      "x",
      "twitter",
      piece.title.toLowerCase(),
    ],
    external: true,
  })),
  {
    title: "Hemit Patel · GitHub",
    href: profile.links.github,
    displayUrl: "https://github.com › hemitoncode",
    snippet: "Code for DailySAT, Talem, and other projects by Hemit Patel.",
    keywords: [...nameKeywords, "github", "code", "contact", "hemitoncode"],
    external: true,
  },
  {
    title: "Hemit Patel · LinkedIn",
    href: profile.links.linkedin,
    displayUrl: "https://www.linkedin.com › in › hemitvpatel",
    snippet:
      "Engineering at Ascendance Foundry. Previously Miniswap (YC F25) and Magic Hour (YC W24).",
    keywords: [...nameKeywords, "linkedin", "contact", "work", "experience"],
    external: true,
  },
  {
    title: "Hemit Patel on X",
    href: profile.links.x,
    displayUrl: "https://x.com › hemitoncode",
    snippet: "Hemit Patel writes about AI and the work around it.",
    keywords: [...nameKeywords, "x", "twitter", "contact", "hemitoncode"],
    external: true,
  },
  ...experience.map((item) => ({
    title: `${item.org} — ${item.role}`,
    href: "/search?q=Hemit+Patel#about",
    displayUrl: "https://hemitpatel.com › experience",
    snippet: `${item.role} at ${item.org}. ${item.when}. Hemit Patel.`,
    keywords: [
      ...nameKeywords,
      "experience",
      "work",
      item.org.toLowerCase(),
      item.role.toLowerCase(),
    ],
  })),
];

export function normalizeQuery(query: string) {
  return query
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(text: string) {
  return normalizeQuery(text).split(" ").filter(Boolean);
}

export function queryTerms(query: string) {
  return tokens(query).filter(
    (term) => term.length >= 2 && !STOP_WORDS.has(term),
  );
}

function termMatches(term: string, haystackTokens: string[]) {
  return haystackTokens.some(
    (token) => token === term || token.startsWith(term),
  );
}

export function searchHits(query: string): SearchHit[] {
  if (isProfileQuery(query)) return searchIndex;

  const terms = queryTerms(query);
  if (terms.length === 0) return [];

  return searchIndex
    .map((hit) => {
      const haystack = `${hit.title} ${hit.snippet} ${hit.keywords.join(" ")}`;
      const haystackTokens = tokens(haystack);
      const matched = terms.every((term) => termMatches(term, haystackTokens));
      if (!matched) return { hit, score: 0 };

      const titleTokens = tokens(hit.title);
      const score = terms.reduce((total, term) => {
        if (termMatches(term, titleTokens)) return total + 3;
        return total + 1;
      }, 0);
      return { hit, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.hit);
}

export function isProfileQuery(query: string) {
  const q = normalizeQuery(query);
  return (
    !q ||
    q === "hemit" ||
    q === "patel" ||
    q === "hemit patel" ||
    q === "about" ||
    q === "about me" ||
    q === "toronto"
  );
}

export function activeTab(query: string) {
  const q = normalizeQuery(query);
  if (q === "writing" || q === "essay" || q === "essays") return "writing";
  if (q === "project" || q === "projects") return "projects";
  if (q === "contact") return "contact";
  if (isProfileQuery(query)) return "all";
  return "all";
}
