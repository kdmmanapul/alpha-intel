export const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "oldest", label: "Oldest" },
  { value: "title-asc", label: "Title A-Z" },
  { value: "title-desc", label: "Title Z-A" },
] as const;

export const DATE_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "today", label: "Today" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "this-year", label: "This Year" },
] as const;

export const ARTICLES_PER_PAGE = 6;
export const TRADES_PER_PAGE = 10;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
export type DateFilterValue = (typeof DATE_FILTER_OPTIONS)[number]["value"];
