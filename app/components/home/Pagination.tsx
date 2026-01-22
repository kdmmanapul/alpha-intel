"use client";

import { FONT_FAMILY } from "@/lib/constants/styles";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageNumbers: (number | string)[];
  onPageChange: (page: number) => void;
  keyPrefix?: string;
}

export default function Pagination({
  currentPage,
  totalPages,
  pageNumbers,
  onPageChange,
  keyPrefix = "",
}: PaginationProps) {
  if (totalPages <= 0) return null;

  return (
    <div className="flex items-center gap-1 justify-center mt-5">
      {currentPage > 1 && (
        <button
          onClick={() => onPageChange(currentPage - 1)}
          className="h-9 px-4 pl-4 pr-[10px] rounded-[6px] flex items-center gap-1"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0)",
            color: "#F3F4F6",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 500,
              fontSize: "12px",
              lineHeight: "1.67em",
            }}
          >
            Previous
          </span>
        </button>
      )}

      {pageNumbers.map((page, index) =>
        page === "..." ? (
          <button
            key={`${keyPrefix}ellipsis-${index}`}
            className="w-9 h-9 flex items-center justify-center"
          >
            <span className="text-[#F3F4F6]">...</span>
          </button>
        ) : (
          <button
            key={`${keyPrefix}page-${page}`}
            onClick={() => onPageChange(page as number)}
            className="w-10 h-9 rounded-[6px] flex items-center justify-center"
            style={{
              backgroundColor:
                currentPage === page ? "#A2FE00" : "rgba(255, 255, 255, 0)",
              color: currentPage === page ? "#090B09" : "#F3F4F6",
            }}
          >
            {page}
          </button>
        )
      )}

      {currentPage < totalPages && (
        <button
          onClick={() => onPageChange(currentPage + 1)}
          className="h-9 px-4 pl-4 pr-[10px] rounded-[6px] flex items-center gap-1"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0)",
            color: "#F3F4F6",
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 500,
              fontSize: "12px",
              lineHeight: "1.67em",
            }}
          >
            Next
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      )}
    </div>
  );
}
