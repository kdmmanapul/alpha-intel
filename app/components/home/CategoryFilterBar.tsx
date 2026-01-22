"use client";

import { CATEGORIES } from "@/lib/constants/categories";
import { FONT_FAMILY } from "@/lib/constants/styles";

interface CategoryFilterBarProps {
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

export default function CategoryFilterBar({
  activeCategory,
  onCategoryChange,
}: CategoryFilterBarProps) {
  return (
    <div className="mb-5 px-5 lg:px-0">
      <div className="flex gap-[10px] overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5 lg:mx-0 lg:px-0 lg:flex-wrap">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className="px-4 py-1.5 rounded-[10px] shrink-0 text-sm whitespace-nowrap group transition-all duration-200 hover:brightness-110"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: activeCategory === category.id ? 500 : 400,
              lineHeight: "1.7142857142857142em",
              textAlign: "center",
              background:
                activeCategory === category.id
                  ? "linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)"
                  : "linear-gradient(135deg, rgba(26, 38, 26, 0.9) 0%, rgba(20, 30, 20, 0.8) 100%)",
              border:
                activeCategory === category.id
                  ? "1px solid rgba(162, 254, 0, 0.6)"
                  : "1px solid rgba(0, 139, 1, 0.5)",
              boxShadow:
                activeCategory === category.id
                  ? "0px 0px 0px 2px rgba(212, 255, 185, 0.18)"
                  : "none",
              color: activeCategory === category.id ? "#090B09" : "#DDFFE2",
              textShadow:
                activeCategory !== category.id
                  ? "0px 1px 3px rgba(0, 0, 0, 0.3)"
                  : "none",
            }}
          >
            <span className="inline-block transition-transform duration-200 group-hover:scale-105">
              {category.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
