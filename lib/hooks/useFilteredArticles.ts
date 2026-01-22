"use client";

import { useMemo } from "react";
import { CATEGORY_PATTERNS } from "@/lib/constants/categories";
import type { SortValue, DateFilterValue } from "@/lib/constants/filterOptions";
import { parseDate, isDateInRange } from "@/lib/utils/dateFilters";

export interface DisplayArticle {
  id: string | number;
  title: string;
  date: string;
  category: string;
  image: string | null;
}

interface UseFilteredArticlesParams {
  articles: DisplayArticle[];
  searchQuery: string;
  activeCategory: string;
  dateFilter: DateFilterValue;
  sortBy: SortValue;
}

export function useFilteredArticles({
  articles,
  searchQuery,
  activeCategory,
  dateFilter,
  sortBy,
}: UseFilteredArticlesParams): DisplayArticle[] {
  return useMemo(() => {
    let filtered = [...articles];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((article) =>
        article.title.toLowerCase().includes(query)
      );
    }

    if (activeCategory !== "all") {
      const categoryPatterns = CATEGORY_PATTERNS[activeCategory] || [];
      filtered = filtered.filter((article) =>
        categoryPatterns.some((pattern) => article.category.includes(pattern))
      );
    }

    filtered = filtered.filter((article) => {
      const articleDate = parseDate(article.date);
      return isDateInRange(articleDate, dateFilter);
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "latest":
          return parseDate(b.date).getTime() - parseDate(a.date).getTime();
        case "oldest":
          return parseDate(a.date).getTime() - parseDate(b.date).getTime();
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return filtered;
  }, [articles, searchQuery, activeCategory, dateFilter, sortBy]);
}
