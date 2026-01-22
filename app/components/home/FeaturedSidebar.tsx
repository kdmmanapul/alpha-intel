"use client";

import Link from "next/link";
import { FONT_FAMILY } from "@/lib/constants/styles";
import { FeaturedSidebarSkeleton } from "../Skeletons";
import type { Article } from "@/lib/types/article";
import { formatArticleDate } from "@/lib/utils/dateFilters";

interface FeaturedSidebarProps {
  article: Article | null;
  isLoading: boolean;
}

export default function FeaturedSidebar({
  article,
  isLoading,
}: FeaturedSidebarProps) {
  return (
    <div
      className="rounded-[10px] p-5 lg:h-[386px] overflow-hidden"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        backdropFilter: "blur(15px)",
      }}
    >
      <h2
        className="text-white mb-4 text-[22px]"
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: 700,
          lineHeight: "1.02em",
        }}
      >
        Featured
      </h2>

      {isLoading ? (
        <FeaturedSidebarSkeleton />
      ) : article ? (
        <Link href={`/article/${article.id}`}>
          <img
            src={article.image_url || "/images/carousel/featured-article-3.png"}
            alt={article.title}
            className="rounded-[6px] mb-4 object-cover w-full h-[187px]"
          />
          <div className="mb-1">
            <span
              className="text-[#BED8C2] text-sm"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 400,
                lineHeight: "1.71em",
                textShadow:
                  "0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)",
              }}
            >
              {article.category || "News"}
            </span>
          </div>
          <h3
            className="text-[#F3F4F6] mb-2 text-xl line-clamp-2 min-h-[52px]"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 500,
              lineHeight: "1.28em",
            }}
          >
            {article.title}
          </h3>
          <p
            className="text-[#595959] text-xs mb-3"
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 400,
              fontSize: "12px",
              lineHeight: "1.67em",
            }}
          >
            {formatArticleDate(article.created_at)}
          </p>
          {article.excerpt && (
            <p
              className="text-[#9CA3AF] text-sm line-clamp-3"
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 400,
                fontSize: "12px",
                lineHeight: "1.67em",
              }}
            >
              {article.excerpt}
            </p>
          )}
        </Link>
      ) : (
        <>
          <img
            src="/images/carousel/featured-article-3.png"
            alt="No featured articles"
            className="rounded-[6px] mb-4 object-cover w-full h-[187px]"
          />
          <p
            className="text-[#9CA3AF] text-sm"
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: "14px",
            }}
          >
            No featured articles yet.
          </p>
        </>
      )}
    </div>
  );
}
