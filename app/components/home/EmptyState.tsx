"use client";

import { FONT_FAMILY } from "@/lib/constants/styles";

interface EmptyStateProps {
  message?: string;
}

export default function EmptyState({
  message = "No articles found matching your filters.",
}: EmptyStateProps) {
  return (
    <div className="text-center py-10">
      <p
        className="text-[#9CA3AF]"
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: "16px",
        }}
      >
        {message}
      </p>
    </div>
  );
}
