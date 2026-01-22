"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import FeaturedCarousel from "./components/FeaturedCarousel";
import FeaturedArticlesModal, {
  shouldShowFeaturedModal,
  dismissFeaturedModalForToday,
} from "./components/modal/FeaturedArticlesModal";
import ArticleImagePlaceholder from "./components/ArticleImagePlaceholder";
import {
  ArticleCardSkeleton,
  ArticleCardSkeletonMobile,
  FeaturedSidebarSkeleton,
  TrendingArticleSkeleton,
} from "./components/Skeletons";
import type { Article } from "@/lib/types/article";

const categories = [
  { id: "all", label: "All" },
  { id: "breaking", label: "Breaking News" },
  { id: "trending", label: "Trending" },
  { id: "news", label: "News" },
  { id: "altcoins", label: "Altcoins" },
  { id: "technology", label: "Technology" },
  { id: "web3", label: "Web3" },
  { id: "regulation", label: "Regulation" },
  { id: "ai", label: "AI" },
];

const featuredArticles = [
  {
    id: 1,
    title: "Pasar Kripto Menguat Usai Trump Naikkan Tarif Kanada, Investor…",
    date: "October 26, 2025 | 12:00 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-1.png",
    fullTitle:
      "Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.",
  },
  {
    id: 2,
    title: 'Trump Naikkan Tarif Kanada 10% Usai Tuding Iklan Reagan "Palsu d…',
    date: "October 26, 2025 | 05:19 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-2.png",
    fullTitle:
      "Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.",
  },
  {
    id: 3,
    title: "AS dan Tiongkok Sepakat Akhiri Perang Dagang, Trump dan Xi Siap…",
    date: "October 26, 2025 | 18:35 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-3.png",
    fullTitle:
      "US and China Agree to End Trade War, Trump and Xi Ready to Sign Major Agreement.",
  },
  {
    id: 4,
    title: 'Trump Naikkan Tarif Kanada 10% Usai Tuding Iklan Reagan "Palsu d…',
    date: "October 26, 2025 | 05:19 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-2.png",
    fullTitle:
      "Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.",
  },
  {
    id: 5,
    title: "AS dan Tiongkok Sepakat Akhiri Perang Dagang, Trump dan Xi Siap…",
    date: "October 26, 2025 | 18:35 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-3.png",
    fullTitle:
      "US and China Agree to End Trade War, Trump and Xi Ready to Sign Major Agreement.",
  },
];

const articles = [
  {
    id: 1,
    title:
      "Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.",
    date: "October 26, 2025 | 14:51 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 2,
    title:
      "Video Platform Rumble Partners with Tether to Launch Bitcoin Tipping Feature",
    date: "October 26, 2025 | 12:30 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 3,
    title:
      "Ethereum 2.0 Staking Reaches New Milestone with 50 Million ETH Locked",
    date: "October 25, 2025 | 18:15 WIB",
    category: "News",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 4,
    title: "Solana Network Experiences Brief Outage, Developers Working on Fix",
    date: "October 25, 2025 | 15:42 WIB",
    category: "News",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 5,
    title:
      "Cardano Announces Major Partnership with African Governments for Digital Identity",
    date: "October 24, 2025 | 10:20 WIB",
    category: "News",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 6,
    title:
      "Polygon Launches New Zero-Knowledge Proof Solution for Enhanced Privacy",
    date: "October 24, 2025 | 09:05 WIB",
    category: "Technology",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 7,
    title:
      "Chainlink Integrates with Major Cloud Providers for Enterprise Adoption",
    date: "October 23, 2025 | 16:30 WIB",
    category: "Technology",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 8,
    title:
      "Uniswap V4 Goes Live with Customizable Hooks and Improved Gas Efficiency",
    date: "October 23, 2025 | 14:00 WIB",
    category: "Web3",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 9,
    title:
      "Aave Protocol Introduces New Lending Features for Institutional Investors",
    date: "October 22, 2025 | 11:45 WIB",
    category: "Web3",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 10,
    title:
      "OpenAI Releases GPT-5 with Enhanced Blockchain Analysis Capabilities",
    date: "October 22, 2025 | 08:30 WIB",
    category: "AI",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 11,
    title: "Machine Learning Models Predict Bitcoin Price Surge in Q4 2025",
    date: "October 21, 2025 | 20:15 WIB",
    category: "AI",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 12,
    title:
      "Dogecoin Surges 25% After Elon Musk Announces New Payment Integration",
    date: "October 21, 2025 | 17:00 WIB",
    category: "Altcoins",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 13,
    title:
      "Shiba Inu Community Burns 10 Billion Tokens in Record-Breaking Event",
    date: "October 20, 2025 | 13:20 WIB",
    category: "Altcoins",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 14,
    title: "SEC Approves New Framework for Cryptocurrency Exchange Regulations",
    date: "October 20, 2025 | 10:10 WIB",
    category: "Regulation",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 15,
    title: "European Union Finalizes MiCA Regulations for Crypto Asset Markets",
    date: "October 19, 2025 | 15:30 WIB",
    category: "Regulation",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 16,
    title:
      "Bitcoin Reaches New All-Time High Above $150,000 Amid Institutional Demand",
    date: "October 19, 2025 | 12:00 WIB",
    category: "News - Breaking News",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 17,
    title:
      "NFT Marketplace OpenSea Launches New Creator Royalty Protection System",
    date: "October 18, 2025 | 19:45 WIB",
    category: "Web3",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 18,
    title:
      "MetaMask Introduces Snaps Feature for Enhanced Wallet Functionality",
    date: "October 18, 2025 | 16:20 WIB",
    category: "Web3",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 19,
    title:
      "Artificial Intelligence Helps Detect Smart Contract Vulnerabilities",
    date: "October 17, 2025 | 14:00 WIB",
    category: "AI",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 20,
    title:
      "Avalanche Network Processes Record 1 Million Transactions in Single Day",
    date: "October 17, 2025 | 11:30 WIB",
    category: "Technology",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 21,
    title:
      "Litecoin Halving Event Completed Successfully, Miners Adjust Operations",
    date: "October 16, 2025 | 09:15 WIB",
    category: "Altcoins",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 22,
    title:
      "Binance Announces New Compliance Measures Following Regulatory Review",
    date: "October 16, 2025 | 07:00 WIB",
    category: "Regulation",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 23,
    title:
      "Decentralized Social Media Platform Mastodon Integrates Crypto Payments",
    date: "October 15, 2025 | 18:30 WIB",
    category: "Web3",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 24,
    title:
      "Google Cloud Partners with Polygon for Enterprise Blockchain Solutions",
    date: "October 15, 2025 | 15:45 WIB",
    category: "Technology",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 25,
    title: "ChatGPT Now Supports Real-Time Cryptocurrency Price Analysis",
    date: "October 14, 2025 | 13:20 WIB",
    category: "AI",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 26,
    title: "Ripple XRP Gains Momentum as SEC Lawsuit Nears Resolution",
    date: "October 14, 2025 | 10:00 WIB",
    category: "Altcoins",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 27,
    title:
      "Japan Updates Cryptocurrency Regulations to Attract Global Exchanges",
    date: "October 13, 2025 | 17:15 WIB",
    category: "Regulation",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 28,
    title: "Ethereum Name Service ENS Sees Record Domain Registrations",
    date: "October 13, 2025 | 14:30 WIB",
    category: "Web3",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 29,
    title: "Stablecoin Market Cap Surpasses $200 Billion Milestone",
    date: "October 12, 2025 | 12:00 WIB",
    category: "News",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 30,
    title: "Layer 2 Solutions Process More Transactions Than Ethereum Mainnet",
    date: "October 12, 2025 | 09:45 WIB",
    category: "Technology",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 31,
    title: "AI-Powered Trading Bots Generate 30% Returns in Q3 2025",
    date: "October 11, 2025 | 20:00 WIB",
    category: "AI",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 32,
    title:
      "Cosmos Hub Implements Major Upgrade for Inter-Blockchain Communication",
    date: "October 11, 2025 | 16:30 WIB",
    category: "Technology",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 33,
    title: "DeFi Total Value Locked Reaches $100 Billion After Market Recovery",
    date: "October 10, 2025 | 11:20 WIB",
    category: "Web3",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 34,
    title: "Monero Privacy Features Enhanced with New Ring Signature Algorithm",
    date: "October 10, 2025 | 08:15 WIB",
    category: "Altcoins",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 35,
    title: "UK Government Proposes New Crypto Tax Guidelines for 2026",
    date: "October 9, 2025 | 19:00 WIB",
    category: "Regulation",
    image: "/images/carousel/featured-article-2.png",
  },
  {
    id: 36,
    title: "Arbitrum Network Processes 10 Million Transactions in Record Time",
    date: "October 9, 2025 | 15:45 WIB",
    category: "Technology",
    image: "/images/carousel/featured-article-2.png",
  },
];

const trendingArticles = [
  {
    id: 1,
    title: "SynFutures Luncurkan Kontrak Perpetual untu...",
    category: "Web3",
    image: null,
  },
  {
    id: 2,
    title: "SynFutures Luncurkan Kontrak Perpetual untu...",
    category: "Web3",
    image: null,
  },
  {
    id: 3,
    title: "SynFutures Luncurkan Kontrak Perpetual untu...",
    category: "Web3",
    image: null,
  },
  {
    id: 4,
    title: "SynFutures Luncurkan Kontrak Perpetual untu...",
    category: "Web3",
    image: null,
  },
];

const sortOptions = [
  { value: "latest", label: "Latest" },
  { value: "oldest", label: "Oldest" },
  { value: "title-asc", label: "Title A-Z" },
  { value: "title-desc", label: "Title Z-A" },
];

const dateFilterOptions = [
  { value: "all", label: "All" },
  { value: "today", label: "Today" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "this-year", label: "This Year" },
];

const parseDate = (dateString: string): Date => {
  const datePart = dateString.split(" | ")[0];
  return new Date(datePart);
};

const isDateInRange = (articleDate: Date, filter: string): boolean => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (filter) {
    case "today":
      return articleDate >= today;
    case "this-week":
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      return articleDate >= weekAgo;
    case "this-month":
      const monthAgo = new Date(today);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return articleDate >= monthAgo;
    case "this-year":
      const yearAgo = new Date(today);
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);
      return articleDate >= yearAgo;
    case "all":
    default:
      return true;
  }
};

const getCategoryPattern = (categoryId: string): string[] => {
  const categoryMap: Record<string, string[]> = {
    all: [],
    breaking: ["Breaking News"],
    trending: ["Trending"],
    news: ["News"],
    altcoins: ["Altcoins"],
    technology: ["Technology"],
    web3: ["Web3"],
    regulation: ["Regulation"],
    ai: ["AI"],
  };
  return categoryMap[categoryId] || [];
};

const ARTICLES_PER_PAGE = 6;

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [dateFilter, setDateFilter] = useState("all");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [dbArticles, setDbArticles] = useState<Article[]>([]);
  const [dbFeaturedArticles, setDbFeaturedArticles] = useState<Article[]>([]);
  const [dbTrendingArticles, setDbTrendingArticles] = useState<Article[]>([]);
  const [showFeaturedModal, setShowFeaturedModal] = useState(false);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [trendingLoading, setTrendingLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const response = await fetch("/api/articles");
        if (response.ok) {
          const data = await response.json();
          setDbArticles(data);
        }
      } catch {
        console.error("Failed to fetch articles from database");
      } finally {
        setArticlesLoading(false);
      }
    };
    fetchArticles();
  }, []);

  useEffect(() => {
    const fetchFeaturedArticles = async () => {
      try {
        const response = await fetch("/api/articles?featured=true");
        if (response.ok) {
          const data = await response.json();
          setDbFeaturedArticles(data);
          if (data.length > 0 && shouldShowFeaturedModal()) {
            setTimeout(() => setShowFeaturedModal(true), 500);
          }
        }
      } catch {
        console.error("Failed to fetch featured articles");
      } finally {
        setFeaturedLoading(false);
      }
    };
    fetchFeaturedArticles();
  }, []);

  useEffect(() => {
    const fetchTrendingArticles = async () => {
      try {
        const response = await fetch("/api/articles?trending=true");
        if (response.ok) {
          const data = await response.json();
          setDbTrendingArticles(data);
        }
      } catch {
        console.error("Failed to fetch trending articles");
      } finally {
        setTrendingLoading(false);
      }
    };
    fetchTrendingArticles();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery, dateFilter, sortBy]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        !target.closest(".sort-dropdown-container") &&
        !target.closest(".date-dropdown-container")
      ) {
        setShowSortDropdown(false);
        setShowDateDropdown(false);
      }
    };

    if (showSortDropdown || showDateDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [showSortDropdown, showDateDropdown]);

  const displayArticles = useMemo(() => {
    if (dbArticles.length > 0) {
      return dbArticles.map((article) => ({
        id: article.id,
        title: article.title,
        date:
          new Date(article.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }) +
          " | " +
          new Date(article.created_at).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        category: article.category || "News",
        image: article.image_url || null,
      }));
    }
    return articles;
  }, [dbArticles]);

  const carouselArticles = useMemo(() => {
    if (dbArticles.length > 0) {
      return dbArticles.slice(0, 5).map((article) => ({
        id: article.id,
        title: article.title.length > 60 ? article.title.substring(0, 60) + "..." : article.title,
        fullTitle: article.title,
        date:
          new Date(article.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }) +
          " | " +
          new Date(article.created_at).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        category: article.category || "News",
        image: article.image_url || null,
      }));
    }
    return featuredArticles;
  }, [dbArticles]);

  const trendingDisplayArticles = useMemo(() => {
    if (dbTrendingArticles.length > 0) {
      return dbTrendingArticles.slice(0, 4).map((article) => ({
        id: article.id,
        title: article.title.length > 45 ? article.title.substring(0, 45) + "..." : article.title,
        category: article.category || "News",
        image: article.image_url || null,
      }));
    }
    return trendingArticles;
  }, [dbTrendingArticles]);

  const filteredAndSortedArticles = useMemo(() => {
    let filtered = [...displayArticles];

    if (searchQuery.trim()) {
      filtered = filtered.filter((article) =>
        article.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeCategory !== "all") {
      const categoryPatterns = getCategoryPattern(activeCategory);
      filtered = filtered.filter((article) => {
        return categoryPatterns.some((pattern) =>
          article.category.includes(pattern)
        );
      });
    }

    filtered = filtered.filter((article) => {
      const articleDate = parseDate(article.date);
      return isDateInRange(articleDate, dateFilter);
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "latest":
          return parseDate(b.date).getTime() - parseDate(a.date).getTime();
        case "oldest":
          return parseDate(a.date).getTime() - parseDate(b.date).getTime();
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "title-desc":
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return filtered;
  }, [displayArticles, searchQuery, activeCategory, dateFilter, sortBy]);

  const totalPages = Math.ceil(
    filteredAndSortedArticles.length / ARTICLES_PER_PAGE
  );
  const startIndex = (currentPage - 1) * ARTICLES_PER_PAGE;
  const endIndex = startIndex + ARTICLES_PER_PAGE;
  const paginatedArticles = filteredAndSortedArticles.slice(
    startIndex,
    endIndex
  );

  const getPageNumbers = () => {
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
  };

  const selectedSortLabel =
    sortOptions.find((opt) => opt.value === sortBy)?.label || "Latest";
  const selectedDateLabel =
    dateFilterOptions.find((opt) => opt.value === dateFilter)?.label || "All";

  return (
    <div
      className="min-h-screen lg:p-[30px]"
      style={{ backgroundColor: "#141614" }}
    >
      <div className="container mx-auto">
        {/* Mobile Search Section - Only visible on mobile */}
        <div
          className="lg:hidden w-full"
          style={{
            backgroundColor: "#000000",
            borderBottom: "1px solid #212922",
          }}
        >
          <div className="px-5 py-2.5 pb-5">
            {/* Search Bar Container */}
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
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF] text-sm"
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), system-ui, sans-serif",
                    fontSize: "14px",
                    lineHeight: "1.43em",
                  }}
                />
              </div>
              {/* Settings Icon */}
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
                  <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
            </div>

            {/* Navigation Links - Horizontal Row Layout */}
            <div className="flex items-stretch w-full">
              <Link
                href="/"
                className="flex-1 flex items-center justify-center py-2.5 border-b-2 border-[#77BC02]"
                style={{
                  fontFamily:
                    "var(--font-space-grotesk), system-ui, sans-serif",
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
                  fontFamily:
                    "var(--font-space-grotesk), system-ui, sans-serif",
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
                  fontFamily:
                    "var(--font-space-grotesk), system-ui, sans-serif",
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

        {/* Category Filters */}
        <div className="mb-5 px-5 lg:px-0">
          <div className="flex gap-[10px] overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5 lg:mx-0 lg:px-0 lg:flex-wrap">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className="px-4 py-1.5 rounded-[10px] shrink-0 text-sm whitespace-nowrap group transition-all duration-200 hover:brightness-110"
                style={{
                  fontFamily:
                    "var(--font-space-grotesk), system-ui, sans-serif",
                  fontWeight: activeCategory === category.id ? 500 : 400,
                  lineHeight: "1.7142857142857142em",
                  textAlign: "center",
                  background:
                    activeCategory === category.id
                      ? "linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)"
                      : "linear-gradient(135deg, rgba(26, 38, 26, 0.9) 0%, rgba(20, 30, 20, 0.8) 100%)",
                  border: activeCategory === category.id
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

        {/* Main Content Area */}
        <div className="flex flex-col lg:flex-row gap-[18px] lg:gap-[30px] px-5 lg:px-0">
          {/* Left Column - Main Articles */}
          <div className="flex-1 w-full min-w-0">
            {/* Sort/Filter Options - Hidden on mobile */}
            <div className="hidden lg:flex flex-col sm:flex-row gap-2 sm:gap-[10px] mb-5 w-full sm:w-auto sm:max-w-[521.66px]">
                {/* Sort Dropdown */}
                <div className="relative flex-1 sort-dropdown-container">
                  <button
                    onClick={() => {
                      setShowSortDropdown(!showSortDropdown);
                      setShowDateDropdown(false);
                    }}
                    className="w-full px-[18px] py-0 rounded-[10px] flex items-center justify-between"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.11)",
                      backdropFilter: "blur(23px)",
                      border: "1px solid",
                      borderImage:
                        "linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1",
                      height: "40px",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      className="text-[#D1D5DB]"
                      style={{
                        fontFamily:
                          "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 400,
                        fontSize: "14px",
                        lineHeight: "1.43em",
                      }}
                    >
                      Sort by: {selectedSortLabel}
                    </span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#D1D5DB"
                      strokeWidth="2"
                      style={{
                        transform: showSortDropdown
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.2s",
                      }}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {showSortDropdown && (
                    <div
                      className="absolute top-full left-0 right-0 mt-1 rounded-[10px] z-10 overflow-hidden"
                      style={{
                        backgroundColor: "rgba(20, 22, 20, 0.95)",
                        backdropFilter: "blur(23px)",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.3)",
                      }}
                    >
                      {sortOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setSortBy(option.value);
                            setShowSortDropdown(false);
                          }}
                          className="w-full px-[18px] py-2.5 text-left hover:bg-white/5 transition-colors"
                          style={{
                            fontFamily:
                              "var(--font-space-grotesk), system-ui, sans-serif",
                            fontWeight: sortBy === option.value ? 500 : 400,
                            fontSize: "14px",
                            lineHeight: "1.43em",
                            color:
                              sortBy === option.value ? "#A2FE00" : "#D1D5DB",
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {/* Date Filter Dropdown */}
                <div className="relative flex-1 date-dropdown-container">
                  <button
                    onClick={() => {
                      setShowDateDropdown(!showDateDropdown);
                      setShowSortDropdown(false);
                    }}
                    className="w-full px-[18px] py-0 rounded-[10px] flex items-center justify-between"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.11)",
                      backdropFilter: "blur(23px)",
                      border: "1px solid",
                      borderImage:
                        "linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1",
                      height: "40px",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      className="text-[#D1D5DB]"
                      style={{
                        fontFamily:
                          "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 400,
                        fontSize: "14px",
                        lineHeight: "1.43em",
                      }}
                    >
                      Date: {selectedDateLabel}
                    </span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#D1D5DB"
                      strokeWidth="2"
                      style={{
                        transform: showDateDropdown
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.2s",
                      }}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {showDateDropdown && (
                    <div
                      className="absolute top-full left-0 right-0 mt-1 rounded-[10px] z-10 overflow-hidden"
                      style={{
                        backgroundColor: "rgba(20, 22, 20, 0.95)",
                        backdropFilter: "blur(23px)",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.3)",
                      }}
                    >
                      {dateFilterOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setDateFilter(option.value);
                            setShowDateDropdown(false);
                          }}
                          className="w-full px-[18px] py-2.5 text-left hover:bg-white/5 transition-colors"
                          style={{
                            fontFamily:
                              "var(--font-space-grotesk), system-ui, sans-serif",
                            fontWeight: dateFilter === option.value ? 500 : 400,
                            fontSize: "14px",
                            lineHeight: "1.43em",
                            color:
                              dateFilter === option.value
                                ? "#A2FE00"
                                : "#D1D5DB",
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
            </div>

            {/* Featured Carousel */}
            <div className="-mx-5 lg:mx-0">
              <FeaturedCarousel articles={carouselArticles} loading={articlesLoading} />
            </div>

            {/* Articles Grid - Hidden on mobile, shown on desktop */}
            <div className="hidden lg:block space-y-5">
              {articlesLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <ArticleCardSkeleton key={`skeleton-${index}`} />
                  ))}
                </div>
              ) : paginatedArticles.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {paginatedArticles.map((article, index) => (
                    <motion.div
                      key={article.id}
                      className="h-full"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                    >
                      <Link
                        href={`/article/${article.id}`}
                        className="flex flex-col h-full rounded-[12px] overflow-hidden p-5 group relative"
                        style={{
                          background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.3), inset 0px 1px 0px rgba(255, 255, 255, 0.05)',
                          transition: 'all 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-6px) scale(1.01)';
                          e.currentTarget.style.boxShadow = '0px 12px 40px rgba(0, 0, 0, 0.4), 0px 0px 30px rgba(162, 254, 0, 0.1), inset 0px 1px 0px rgba(255, 255, 255, 0.1)';
                          e.currentTarget.style.borderColor = 'rgba(162, 254, 0, 0.2)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0) scale(1)';
                          e.currentTarget.style.boxShadow = '0px 4px 20px rgba(0, 0, 0, 0.3), inset 0px 1px 0px rgba(255, 255, 255, 0.05)';
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                        }}
                      >
                        {/* Radial glow effect on hover */}
                        <div
                          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          style={{
                            background: 'radial-gradient(circle at center 30%, rgba(162, 254, 0, 0.08) 0%, transparent 60%)',
                          }}
                        />

                        <div
                          className="rounded-[6px] mb-4 overflow-hidden h-[187px] relative"
                          style={{
                            width: "100%",
                            backgroundColor: "#1a1c1a",
                          }}
                        >
                          {article.image ? (
                            <img
                              src={article.image}
                              alt={article.title}
                              className="transition-transform duration-500 ease-out group-hover:scale-105"
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                display: "block",
                              }}
                            />
                          ) : (
                            <ArticleImagePlaceholder />
                          )}
                          {/* Bottom gradient overlay */}
                          <div
                            className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
                            style={{
                              background: 'linear-gradient(to top, rgba(20, 22, 20, 0.8) 0%, transparent 100%)',
                            }}
                          />
                        </div>
                        <div className="mb-1 relative">
                          <span
                            className="text-[#BED8C2] text-sm"
                            style={{
                              fontFamily:
                                "var(--font-space-grotesk), system-ui, sans-serif",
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
                          className="text-[#F3F4F6] mb-2 line-clamp-2 text-xl group-hover:text-[#A2FE00] transition-colors duration-300 relative min-h-[52px]"
                          style={{
                            fontFamily:
                              "var(--font-space-grotesk), system-ui, sans-serif",
                            fontWeight: 500,
                            lineHeight: "1.28em",
                          }}
                        >
                          {article.title}
                        </h3>
                        <p
                          className="text-[#595959] text-xs relative mt-auto"
                          style={{
                            fontFamily:
                              "var(--font-space-grotesk), system-ui, sans-serif",
                            fontWeight: 400,
                            fontSize: "12px",
                            lineHeight: "1.67em",
                          }}
                        >
                          {article.date}
                        </p>

                        {/* Bottom accent line that animates on hover */}
                        <div
                          className="absolute bottom-0 left-0 right-0 h-[2px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                          style={{
                            background: 'linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))',
                            transformOrigin: 'center',
                          }}
                        />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <p
                    className="text-[#9CA3AF]"
                    style={{
                      fontFamily:
                        "var(--font-space-grotesk), system-ui, sans-serif",
                      fontSize: "16px",
                    }}
                  >
                    No articles found matching your filters.
                  </p>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 0 && (
                <div className="flex items-center gap-1 justify-center mt-5">
                  {currentPage > 1 && (
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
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
                          fontFamily:
                            "var(--font-space-grotesk), system-ui, sans-serif",
                          fontWeight: 500,
                          fontSize: "12px",
                          lineHeight: "1.67em",
                        }}
                      >
                        Previous
                      </span>
                    </button>
                  )}
                  {getPageNumbers().map((page, index) =>
                    page === "..." ? (
                      <button
                        key={`ellipsis-${index}`}
                        className="w-9 h-9 flex items-center justify-center"
                      >
                        <span className="text-[#F3F4F6]">...</span>
                      </button>
                    ) : (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page as number)}
                        className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                        style={{
                          backgroundColor:
                            currentPage === page
                              ? "#A2FE00"
                              : "rgba(255, 255, 255, 0)",
                          color: currentPage === page ? "#090B09" : "#F3F4F6",
                        }}
                      >
                        {page}
                      </button>
                    )
                  )}
                  {currentPage < totalPages && (
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="h-9 px-4 pl-4 pr-[10px] rounded-[6px] flex items-center gap-1"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0)",
                        color: "#F3F4F6",
                      }}
                    >
                      <span
                        style={{
                          fontFamily:
                            "var(--font-space-grotesk), system-ui, sans-serif",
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
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="shrink-0 w-full lg:w-[300px] xl:w-[350px] overflow-hidden">
            <div className="space-y-4 lg:space-y-[25px] mt-[18px] lg:mt-0">
              {/* Featured Section */}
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
                    fontFamily:
                      "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 700,
                    lineHeight: "1.02em",
                  }}
                >
                  Featured
                </h2>
                {featuredLoading ? (
                  <FeaturedSidebarSkeleton />
                ) : dbFeaturedArticles.length > 0 ? (
                  <Link href={`/article/${dbFeaturedArticles[0].id}`}>
                    <img
                      src={dbFeaturedArticles[0].image_url || "/images/carousel/featured-article-3.png"}
                      alt={dbFeaturedArticles[0].title}
                      className="rounded-[6px] mb-4 object-cover w-full h-[187px]"
                    />
                    <div className="mb-1">
                      <span
                        className="text-[#BED8C2] text-sm"
                        style={{
                          fontFamily:
                            "var(--font-space-grotesk), system-ui, sans-serif",
                          fontWeight: 400,
                          lineHeight: "1.71em",
                          textShadow:
                            "0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)",
                        }}
                      >
                        {dbFeaturedArticles[0].category || "News"}
                      </span>
                    </div>
                    <h3
                      className="text-[#F3F4F6] mb-2 text-xl line-clamp-2 min-h-[52px]"
                      style={{
                        fontFamily:
                          "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 500,
                        lineHeight: "1.28em",
                      }}
                    >
                      {dbFeaturedArticles[0].title}
                    </h3>
                    <p
                      className="text-[#595959] text-xs mb-3"
                      style={{
                        fontFamily:
                          "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 400,
                        fontSize: "12px",
                        lineHeight: "1.67em",
                      }}
                    >
                      {new Date(dbFeaturedArticles[0].created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })} | {new Date(dbFeaturedArticles[0].created_at).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    {dbFeaturedArticles[0].excerpt && (
                      <p
                        className="text-[#9CA3AF] text-sm line-clamp-3"
                        style={{
                          fontFamily:
                            "var(--font-space-grotesk), system-ui, sans-serif",
                          fontWeight: 400,
                          fontSize: "12px",
                          lineHeight: "1.67em",
                        }}
                      >
                        {dbFeaturedArticles[0].excerpt}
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
                        fontFamily:
                          "var(--font-space-grotesk), system-ui, sans-serif",
                        fontSize: "14px",
                      }}
                    >
                      No featured articles yet.
                    </p>
                  </>
                )}
              </div>

              {/* Top Trending Articles */}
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
                    fontFamily:
                      "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 700,
                    lineHeight: "1.02em",
                  }}
                >
                  Top Trending Articles
                </h2>
                <div className="space-y-3">
                  {trendingLoading ? (
                    [0, 1, 2, 3].map((index) => (
                      <TrendingArticleSkeleton key={`trending-skeleton-${index}`} />
                    ))
                  ) : (
                    trendingDisplayArticles.map((article) => (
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
                                fontFamily:
                                  "var(--font-space-grotesk), system-ui, sans-serif",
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
                              fontFamily:
                                "var(--font-space-grotesk), system-ui, sans-serif",
                              fontWeight: 500,
                              lineHeight: "1.28em",
                            }}
                          >
                            {article.title}
                          </h3>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile Articles Grid - Appears after sidebar, before footer */}
        <div className="lg:hidden px-5 mt-[18px]">
          <div className="space-y-[18px]">
            {articlesLoading ? (
              <div className="grid grid-cols-1 gap-[18px]">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <ArticleCardSkeletonMobile key={`mobile-skeleton-${index}`} />
                ))}
              </div>
            ) : paginatedArticles.length > 0 ? (
              <div className="grid grid-cols-1 gap-[18px]">
                {paginatedArticles.map((article, index) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    <Link
                      href={`/article/${article.id}`}
                      className="block rounded-[12px] overflow-hidden p-4 group relative"
                      style={{
                        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.3), inset 0px 1px 0px rgba(255, 255, 255, 0.05)',
                      }}
                    >
                      {/* Radial glow effect */}
                      <div
                        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                          background: 'radial-gradient(circle at center 30%, rgba(162, 254, 0, 0.08) 0%, transparent 60%)',
                        }}
                      />

                      <div
                        className="rounded-[6px] mb-4 overflow-hidden h-[140px] relative"
                        style={{
                          width: "100%",
                          backgroundColor: "#1a1c1a",
                        }}
                      >
                        {article.image ? (
                          <img
                            src={article.image}
                            alt={article.title}
                            className="transition-transform duration-500 ease-out group-hover:scale-105"
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                        ) : (
                          <ArticleImagePlaceholder />
                        )}
                        {/* Bottom gradient overlay */}
                        <div
                          className="absolute bottom-0 left-0 right-0 h-12 pointer-events-none"
                          style={{
                            background: 'linear-gradient(to top, rgba(20, 22, 20, 0.8) 0%, transparent 100%)',
                          }}
                        />
                      </div>
                      <div className="mb-1 relative">
                        <span
                          className="text-[#BED8C2] text-xs"
                          style={{
                            fontFamily:
                              "var(--font-space-grotesk), system-ui, sans-serif",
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
                        className="text-[#F3F4F6] mb-2 line-clamp-2 text-base group-hover:text-[#A2FE00] transition-colors duration-300 relative min-h-[42px]"
                        style={{
                          fontFamily:
                            "var(--font-space-grotesk), system-ui, sans-serif",
                          fontWeight: 500,
                          lineHeight: "1.28em",
                        }}
                      >
                        {article.title}
                      </h3>
                      <p
                        className="text-[#595959] text-xs relative"
                        style={{
                          fontFamily:
                            "var(--font-space-grotesk), system-ui, sans-serif",
                          fontWeight: 400,
                          fontSize: "12px",
                          lineHeight: "1.67em",
                        }}
                      >
                        {article.date}
                      </p>

                      {/* Bottom accent line */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-[2px] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"
                        style={{
                          background: 'linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))',
                          transformOrigin: 'center',
                        }}
                      />
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <p
                  className="text-[#9CA3AF]"
                  style={{
                    fontFamily:
                      "var(--font-space-grotesk), system-ui, sans-serif",
                    fontSize: "16px",
                  }}
                >
                  No articles found matching your filters.
                </p>
              </div>
            )}

            {/* Pagination - Mobile */}
            {totalPages > 0 && (
              <div className="flex items-center gap-1 justify-center mt-5">
                {currentPage > 1 && (
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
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
                        fontFamily:
                          "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 500,
                        fontSize: "12px",
                        lineHeight: "1.67em",
                      }}
                    >
                      Previous
                    </span>
                  </button>
                )}
                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <button
                      key={`ellipsis-mobile-${index}`}
                      className="w-9 h-9 flex items-center justify-center"
                    >
                      <span className="text-[#F3F4F6]">...</span>
                    </button>
                  ) : (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page as number)}
                      className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                      style={{
                        backgroundColor:
                          currentPage === page
                            ? "#A2FE00"
                            : "rgba(255, 255, 255, 0)",
                        color: currentPage === page ? "#090B09" : "#F3F4F6",
                      }}
                    >
                      {page}
                    </button>
                  )
                )}
                {currentPage < totalPages && (
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="h-9 px-4 pl-4 pr-[10px] rounded-[6px] flex items-center gap-1"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0)",
                      color: "#F3F4F6",
                    }}
                  >
                    <span
                      style={{
                        fontFamily:
                          "var(--font-space-grotesk), system-ui, sans-serif",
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
            )}
          </div>
        </div>
      </div>

      {/* Featured Articles Modal */}
      <FeaturedArticlesModal
        isOpen={showFeaturedModal}
        onClose={() => setShowFeaturedModal(false)}
        articles={dbFeaturedArticles}
        onDontShowToday={dismissFeaturedModalForToday}
      />
    </div>
  );
}
