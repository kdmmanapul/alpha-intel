"use client";

import Link from "next/link";
import { FONT_FAMILY } from "@/lib/constants/styles";
import { TrendingArticleSkeleton } from "../Skeletons";
import ArticleImagePlaceholder from "../ArticleImagePlaceholder";

interface TrendingArticle {
  id: string | number;
  title: string;
  category: string;
  image: string | null;
}

interface TrendingSidebarProps {
  articles: TrendingArticle[];
  isLoading: boolean;
}

export default function TrendingSidebar({
  articles,
  isLoading,
}: TrendingSidebarProps) {
  return (
    <div
      className="rounded-[10px] p-5"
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
        Top Trending Articles
      </h2>

      <div className="space-y-3">
        {isLoading
          ? [0, 1, 2, 3].map((index) => (
              <TrendingArticleSkeleton key={`trending-skeleton-${index}`} />
            ))
          : articles.map((article) => (
              <Link
                key={article.id}
                href={`/article/${article.id}`}
                className="flex gap-3 hover:opacity-80 transition-opacity"
              >
                <div className="rounded-[8px] shrink-0 w-[81px] h-[73px] overflow-hidden">
                  {article.image ? (
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ArticleImagePlaceholder />
                  )}
                </div>
                <div className="flex-1 min-w-0">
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
                      {article.category}
                    </span>
                  </div>
                  <h3
                    className="text-[#F3F4F6] line-clamp-2 text-base"
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: 500,
                      lineHeight: "1.28em",
                    }}
                  >
                    {article.title}
                  </h3>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}
