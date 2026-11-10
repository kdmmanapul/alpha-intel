"use client";

import Link from "next/link";
import { FONT_FAMILY } from "@/lib/constants/styles";

interface MobileSearchNavProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function MobileSearchNav({
  searchQuery,
  onSearchChange,
}: MobileSearchNavProps) {
  return (
    <div
      className="lg:hidden w-full"
      style={{
        backgroundColor: "#000000",
        borderBottom: "1px solid #212922",
      }}
    >
      <div className="px-5 py-2.5 pb-5">
        <form
          role="search"
          className="flex items-center gap-5 mb-5"
          onSubmit={(e) => {
            // Results filter as you type; submitting just dismisses the keyboard.
            e.preventDefault();
            const input = e.currentTarget.querySelector("input");
            input?.blur();
          }}
        >
          <div
            className="flex-1 flex items-center h-[42px] rounded-[10px] px-[18px]"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.11)",
              backdropFilter: "blur(23px)",
            }}
          >
            <svg
              className="w-4 h-4 flex-shrink-0 mr-3"
              fill="none"
              stroke="#9CA3AF"
              viewBox="0 0 24 24"
              style={{ width: "15.31px", height: "16px" }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search articles…"
              aria-label="Search articles"
              enterKeyHint="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF] text-sm"
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: "14px",
                lineHeight: "1.43em",
              }}
            />
          </div>
        </form>

        <div className="flex items-stretch w-full">
          <Link
            href="/"
            className="flex-1 flex items-center justify-center py-2.5 border-b-2 border-[#77BC02]"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 500,
              fontSize: "14px",
              lineHeight: "1.71em",
              color: "#F3F4F6",
            }}
          >
            Browse Articles
          </Link>
          <Link
            href="/course"
            className="flex-1 flex items-center justify-center py-2.5 border-b-2 border-[#595959]"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 500,
              fontSize: "14px",
              lineHeight: "1.71em",
              color: "#595959",
            }}
          >
            Course
          </Link>
        </div>
      </div>
    </div>
  );
}
