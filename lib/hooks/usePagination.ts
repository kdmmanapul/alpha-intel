"use client";

import { useMemo, useCallback } from "react";
import { ARTICLES_PER_PAGE } from "@/lib/constants/filterOptions";

interface UsePaginationParams<T> {
  items: T[];
  currentPage: number;
  itemsPerPage?: number;
}

interface UsePaginationResult<T> {
  paginatedItems: T[];
  totalPages: number;
  startIndex: number;
  endIndex: number;
  pageNumbers: (number | string)[];
}

export function usePagination<T>({
  items,
  currentPage,
  itemsPerPage = ARTICLES_PER_PAGE,
}: UsePaginationParams<T>): UsePaginationResult<T> {
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedItems = items.slice(startIndex, endIndex);

  const pageNumbers = useMemo(() => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 3; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 2; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  }, [currentPage, totalPages]);

  return {
    paginatedItems,
    totalPages,
    startIndex,
    endIndex,
    pageNumbers,
  };
}

export function useResetPageOnFilterChange(
  setCurrentPage: (page: number) => void,
  deps: unknown[]
) {
  return useCallback(() => {
    setCurrentPage(1);
  }, [setCurrentPage, ...deps]);
}
