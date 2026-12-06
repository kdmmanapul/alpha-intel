"use client";

import { useState, useMemo, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import FeaturedCarousel from "./components/FeaturedCarousel";
import FeaturedArticlesModal, {
  shouldShowFeaturedModal,
  dismissFeaturedModalForToday,
} from "./components/modal/FeaturedArticlesModal";
import {
  MobileSearchNav,
  CategoryFilterBar,
  FilterBar,
  ArticleGrid,
  Pagination,
  FeaturedSidebar,
  TrendingSidebar,
} from "./components/home";
import { useArticles, useFeaturedArticles, useTrendingArticles } from "@/lib/hooks/useArticles";
import { useFilteredArticles, type DisplayArticle } from "@/lib/hooks/useFilteredArticles";
import { usePagination } from "@/lib/hooks/usePagination";
import { useNativeRuntime } from "./components/native/NativeRuntimeProvider";
import { isIntroOpen, whenIntroClosed } from "@/lib/intro/introState";
import { formatArticleDate } from "@/lib/utils/dateFilters";
import type { SortValue, DateFilterValue } from "@/lib/constants/filterOptions";

const fallbackFeaturedArticles = [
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

const fallbackTrendingArticles = [
  { id: 1, title: "SynFutures Luncurkan Kontrak Perpetual untu...", category: "Web3", image: null },
  { id: 2, title: "SynFutures Luncurkan Kontrak Perpetual untu...", category: "Web3", image: null },
  { id: 3, title: "SynFutures Luncurkan Kontrak Perpetual untu...", category: "Web3", image: null },
  { id: 4, title: "SynFutures Luncurkan Kontrak Perpetual untu...", category: "Web3", image: null },
];

/**
 * Mirrors the `?search=` URL param (set by the header search) into the home
 * page's article search. Isolated behind its own Suspense boundary so reading
 * search params does not opt the rest of the page out of static rendering.
 */
function SearchParamSync({ onSearch }: { onSearch: (value: string) => void }) {
  const searchParam = useSearchParams().get("search") ?? "";

  useEffect(() => {
    onSearch(searchParam);
  }, [searchParam, onSearch]);

  return null;
}

export default function Home() {
  const { isNative, ready: nativeRuntimeReady } = useNativeRuntime();
  const [activeCategory, setActiveCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortValue>("latest");
  const [dateFilter, setDateFilter] = useState<DateFilterValue>("all");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [showFeaturedModal, setShowFeaturedModal] = useState(false);

  const { data: dbArticles = [], isLoading: articlesLoading } = useArticles();
  const { data: dbFeaturedArticles = [], isLoading: featuredLoading } = useFeaturedArticles();
  const { data: dbTrendingArticles = [], isLoading: trendingLoading } = useTrendingArticles();

  useEffect(() => {
    if (nativeRuntimeReady && !isNative && dbFeaturedArticles.length > 0 && shouldShowFeaturedModal()) {
      // On a first visit the app intro opens too; show this popup after it
      // closes instead of stacking the two.
      let cancelWait: () => void = () => undefined;
      let reopenTimer: ReturnType<typeof setTimeout> | undefined;
      const timer = setTimeout(() => {
        // After the intro, leave a moment for it to fade out first.
        const delay = isIntroOpen() ? 300 : 0;
        cancelWait = whenIntroClosed(() => {
          reopenTimer = setTimeout(() => setShowFeaturedModal(true), delay);
        });
      }, 500);
      return () => {
        clearTimeout(timer);
        clearTimeout(reopenTimer);
        cancelWait();
      };
    }
  }, [dbFeaturedArticles, isNative, nativeRuntimeReady]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery, dateFilter, sortBy]);

  // Typing in the on-page (mobile) search keeps the URL's `?search=` in step,
  // so the header search, shared links and back navigation all agree.
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    const params = new URLSearchParams(window.location.search);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, []);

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
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showSortDropdown, showDateDropdown]);

  const displayArticles: DisplayArticle[] = useMemo(() => {
    if (dbArticles.length > 0) {
      return dbArticles.map((article) => ({
        id: article.id,
        title: article.title,
        date: formatArticleDate(article.created_at),
        category: article.category || "News",
        image: article.image_url || null,
      }));
    }
    return [];
  }, [dbArticles]);

  const carouselArticles = useMemo(() => {
    if (dbArticles.length > 0) {
      return dbArticles.slice(0, 5).map((article) => ({
        id: article.id,
        title: article.title.length > 60 ? article.title.substring(0, 60) + "..." : article.title,
        fullTitle: article.title,
        date: formatArticleDate(article.created_at),
        category: article.category || "News",
        image: article.image_url || null,
      }));
    }
    return fallbackFeaturedArticles;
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
    return fallbackTrendingArticles;
  }, [dbTrendingArticles]);

  const filteredArticles = useFilteredArticles({
    articles: displayArticles,
    searchQuery,
    activeCategory,
    dateFilter,
    sortBy,
  });

  const { paginatedItems, totalPages, pageNumbers } = usePagination({
    items: filteredArticles,
    currentPage,
  });

  const handleSortChange = (value: string) => {
    setSortBy(value as SortValue);
    setShowSortDropdown(false);
  };

  const handleDateFilterChange = (value: string) => {
    setDateFilter(value as DateFilterValue);
    setShowDateDropdown(false);
  };

  const handleSortDropdownToggle = () => {
    setShowSortDropdown(!showSortDropdown);
    setShowDateDropdown(false);
  };

  const handleDateDropdownToggle = () => {
    setShowDateDropdown(!showDateDropdown);
    setShowSortDropdown(false);
  };

  return (
    <div className="min-h-screen lg:p-[30px] overflow-x-hidden" style={{ backgroundColor: "#141614" }}>
      <div className="container mx-auto max-w-full overflow-hidden">
        <Suspense fallback={null}>
          <SearchParamSync onSearch={setSearchQuery} />
        </Suspense>
        <MobileSearchNav searchQuery={searchQuery} onSearchChange={handleSearchChange} />

        <CategoryFilterBar
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <div className="flex flex-col lg:flex-row gap-[18px] lg:gap-[30px] px-5 lg:px-0 overflow-hidden">
          <div className="flex-1 w-full min-w-0 overflow-hidden">
            <FilterBar
              sortBy={sortBy}
              dateFilter={dateFilter}
              showSortDropdown={showSortDropdown}
              showDateDropdown={showDateDropdown}
              onSortChange={handleSortChange}
              onDateFilterChange={handleDateFilterChange}
              onSortDropdownToggle={handleSortDropdownToggle}
              onDateDropdownToggle={handleDateDropdownToggle}
            />

            <div className="-mx-5 lg:mx-0">
              <FeaturedCarousel articles={carouselArticles} loading={articlesLoading} />
            </div>

            <div className="hidden lg:block space-y-5">
              <ArticleGrid
                articles={paginatedItems}
                isLoading={articlesLoading}
                variant="desktop"
              />
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                pageNumbers={pageNumbers}
                onPageChange={setCurrentPage}
              />
            </div>
          </div>

          <aside className="shrink-0 w-full lg:w-[300px] xl:w-[350px] overflow-hidden">
            <div className="space-y-4 lg:space-y-[25px] mt-[18px] lg:mt-0">
              <FeaturedSidebar
                article={dbFeaturedArticles[0] || null}
                isLoading={featuredLoading}
              />
              <TrendingSidebar
                articles={trendingDisplayArticles}
                isLoading={trendingLoading}
              />
            </div>
          </aside>
        </div>

        <div className="lg:hidden px-5 mt-[18px]">
          <div className="space-y-[18px]">
            <ArticleGrid
              articles={paginatedItems}
              isLoading={articlesLoading}
              variant="mobile"
            />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              pageNumbers={pageNumbers}
              onPageChange={setCurrentPage}
              keyPrefix="mobile-"
            />
          </div>
        </div>
      </div>

      {!isNative && (
        <FeaturedArticlesModal
          isOpen={showFeaturedModal}
          onClose={() => setShowFeaturedModal(false)}
          articles={dbFeaturedArticles}
          onDontShowToday={dismissFeaturedModalForToday}
        />
      )}
    </div>
  );
}
