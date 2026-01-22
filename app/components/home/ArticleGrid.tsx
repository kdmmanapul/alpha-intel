"use client";

import ArticleCard from "./ArticleCard";
import EmptyState from "./EmptyState";
import { ArticleCardSkeleton, ArticleCardSkeletonMobile } from "../Skeletons";
import type { DisplayArticle } from "@/lib/hooks/useFilteredArticles";

interface ArticleGridProps {
  articles: DisplayArticle[];
  isLoading: boolean;
  variant?: "desktop" | "mobile";
}

export default function ArticleGrid({
  articles,
  isLoading,
  variant = "desktop",
}: ArticleGridProps) {
  const isMobile = variant === "mobile";
  const gridCols = isMobile ? "grid-cols-1" : "grid-cols-2";
  const gap = isMobile ? "gap-[18px]" : "gap-4";
  const skeletonCount = 6;

  if (isLoading) {
    return (
      <div className={`grid ${gridCols} ${gap}`}>
        {Array.from({ length: skeletonCount }).map((_, index) =>
          isMobile ? (
            <ArticleCardSkeletonMobile key={`skeleton-${index}`} />
          ) : (
            <ArticleCardSkeleton key={`skeleton-${index}`} />
          )
        )}
      </div>
    );
  }

  if (articles.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className={`grid ${gridCols} ${gap}`}>
      {articles.map((article, index) => (
        <ArticleCard
          key={article.id}
          id={article.id}
          title={article.title}
          date={article.date}
          category={article.category}
          image={article.image}
          index={index}
          variant={variant}
        />
      ))}
    </div>
  );
}
