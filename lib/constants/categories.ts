export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "breaking", label: "Breaking News" },
  { id: "trending", label: "Trending" },
  { id: "news", label: "News" },
  { id: "altcoins", label: "Altcoins" },
  { id: "technology", label: "Technology" },
  { id: "web3", label: "Web3" },
  { id: "regulation", label: "Regulation" },
  { id: "ai", label: "AI" },
] as const;

export const CATEGORY_PATTERNS: Record<string, string[]> = {
  all: [],
  breaking: ["Breaking News"],
  trending: ["Trending"],
  news: ["News"],
  altcoins: ["Altcoins"],
  technology: ["Technology"],
  web3: ["Web3"],
  regulation: ["Regulation"],
  ai: ["AI"],
};

export type CategoryId = (typeof CATEGORIES)[number]["id"];
