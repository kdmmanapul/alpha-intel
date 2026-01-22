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
        <div className="flex items-center gap-5 mb-5">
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
              placeholder="Search for something…"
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
          <button className="w-[22px] h-[22px] flex items-center justify-center text-white hover:opacity-80 transition-opacity flex-shrink-0">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>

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
            href="/research"
            className="flex-1 flex items-center justify-center py-2.5 border-b-2 border-[#595959]"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 500,
              fontSize: "14px",
              lineHeight: "1.71em",
              color: "#595959",
            }}
          >
            Research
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
