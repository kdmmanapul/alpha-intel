import type { DateFilterValue } from "../constants/filterOptions";

export const parseDate = (dateString: string): Date => {
  const datePart = dateString.split(" | ")[0];
  return new Date(datePart);
};

export const isDateInRange = (
  articleDate: Date,
  filter: DateFilterValue
): boolean => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (filter) {
    case "today":
      return articleDate >= today;
    case "this-week": {
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return articleDate >= weekAgo;
    }
    case "this-month": {
      const monthAgo = new Date(today);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return articleDate >= monthAgo;
    }
    case "this-year": {
      const yearAgo = new Date(today);
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);
      return articleDate >= yearAgo;
    }
    case "all":
    default:
      return true;
  }
};

export const formatArticleDate = (date: Date | string): string => {
  const d = typeof date === "string" ? new Date(date) : date;
  const datePart = d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart} | ${timePart}`;
};
