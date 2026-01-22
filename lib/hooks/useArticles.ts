"use client";

import { useQuery } from "@tanstack/react-query";
import type { Article } from "@/lib/types/article";

const fetchArticles = async (): Promise<Article[]> => {
  const response = await fetch("/api/articles");
  if (!response.ok) {
    throw new Error("Failed to fetch articles");
  }
  return response.json();
};

const fetchFeaturedArticles = async (): Promise<Article[]> => {
  const response = await fetch("/api/articles?featured=true");
  if (!response.ok) {
    throw new Error("Failed to fetch featured articles");
  }
  return response.json();
};

const fetchTrendingArticles = async (): Promise<Article[]> => {
  const response = await fetch("/api/articles?trending=true");
  if (!response.ok) {
    throw new Error("Failed to fetch trending articles");
  }
  return response.json();
};

export function useArticles() {
  return useQuery({
    queryKey: ["articles"],
    queryFn: fetchArticles,
  });
}

export function useFeaturedArticles() {
  return useQuery({
    queryKey: ["articles", "featured"],
    queryFn: fetchFeaturedArticles,
  });
}

export function useTrendingArticles() {
  return useQuery({
    queryKey: ["articles", "trending"],
    queryFn: fetchTrendingArticles,
  });
}
