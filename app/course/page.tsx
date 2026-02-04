'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Course } from '@/lib/types/course';
import { useAuthContext } from '@/app/components/auth/AuthProvider';
import AccessRestrictionBanner from '@/app/components/ui/AccessRestrictionBanner';
import { createClient } from '@/lib/supabase/client';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'blockchain-basics', label: 'Blockchain Basics' },
  { id: 'defi', label: 'DeFi' },
  { id: 'nfts', label: 'NFTs' },
  { id: 'trading', label: 'Trading' },
  { id: 'web3-development', label: 'Web3 Development' },
  { id: 'security', label: 'Security' },
  { id: 'programming', label: 'Programming' },
];

const levels = [
  { id: 'all', label: 'All Levels' },
  { id: 'Beginner', label: 'Beginner' },
  { id: 'Intermediate', label: 'Intermediate' },
  { id: 'Advanced', label: 'Advanced' },
];

const DISCORD_INVITE_URL = "https://discord.com/invite/alphaintel";

export default function CoursePage() {
  const { isAdmin, hasCoursesAccess, loading: authLoading, user } = useAuthContext();
  const supabase = createClient();

  // Check if user has Discord connected
  const hasDiscordConnected = user?.identities?.some(
    (identity) => identity.provider === "discord"
  ) ?? false;
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeLevel, setActiveLevel] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('latest');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const ITEMS_PER_PAGE = 9;

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('/api/courses?status=published');
        if (response.ok) {
          const data = await response.json();
          setCourses(data);
        }
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeLevel, searchQuery, sortBy]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.sort-dropdown-container')) {
        setShowSortDropdown(false);
      }
    };

    if (showSortDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showSortDropdown]);

  const filteredAndSortedItems = useMemo(() => {
    let filtered = [...courses];

    if (searchQuery.trim()) {
      filtered = filtered.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeCategory !== 'all') {
      filtered = filtered.filter((item) => {
        const categoryMap: Record<string, string> = {
          'blockchain-basics': 'Blockchain Basics',
          'defi': 'DeFi',
          'nfts': 'NFTs',
          'trading': 'Trading',
          'web3-development': 'Web3 Development',
          'security': 'Security',
          'programming': 'Programming',
        };
        return item.category === categoryMap[activeCategory];
      });
    }

    if (activeLevel !== 'all') {
      filtered = filtered.filter((item) => item.level === activeLevel);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'views':
          return (b.views || 0) - (a.views || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [courses, searchQuery, activeCategory, activeLevel, sortBy]);

  const totalPages = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedItems = filteredAndSortedItems.slice(startIndex, endIndex);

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
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 2; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const sortOptions = [
    { value: 'latest', label: 'Latest' },
    { value: 'oldest', label: 'Oldest' },
    { value: 'title-asc', label: 'Title A-Z' },
    { value: 'title-desc', label: 'Title Z-A' },
    { value: 'views', label: 'Most Viewed' },
    { value: 'rating', label: 'Highest Rated' },
  ];

  const selectedSortLabel = sortOptions.find((opt) => opt.value === sortBy)?.label || 'Latest';

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleConnectDiscord = async () => {
    if (!supabase) return;

    await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/course`,
        scopes: "identify email guilds.members.read",
      },
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#141614' }}>
        <div className="text-white">{authLoading ? 'Checking access...' : 'Loading courses...'}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <AccessRestrictionBanner
        title="Login Required"
        message="Please log in to access the courses section. You'll need a verified account to view course content."
        actionLabel="Connect with Discord"
        onAction={handleConnectDiscord}
      />
    );
  }

  if (!hasCoursesAccess) {
    return (
      <AccessRestrictionBanner
        title="Account Verification Required"
        message={
          hasDiscordConnected
            ? "Your Discord account is connected but you don't have the required Verified role yet. Please contact the admins in our Discord server to get verified."
            : "This content is only available to verified users. Please connect your Discord account and ensure you have the Verified role in our Discord server to access courses."
        }
        actionLabel={hasDiscordConnected ? "Contact Admins on Discord" : "Connect Discord Account"}
        onAction={hasDiscordConnected ? undefined : handleConnectDiscord}
        actionHref={hasDiscordConnected ? DISCORD_INVITE_URL : undefined}
        showSyncHelp={hasDiscordConnected}
      />
    );
  }

  return (
    <div
      className="min-h-screen lg:p-[30px]"
      style={{ backgroundColor: '#141614' }}
    >
      <div className="container mx-auto">
        <div className="px-5 lg:px-0 mb-8 lg:mb-10 flex items-start justify-between">
          <div>
            <h1
              className="text-white mb-2 text-3xl lg:text-4xl"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 700,
                lineHeight: '1.2em',
              }}
            >
              Courses
            </h1>
            <p
              className="text-[#9CA3AF] text-base lg:text-lg"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontWeight: 400,
              }}
            >
              Learn from expert instructors with our comprehensive collection of video courses
            </p>
          </div>
          {isAdmin && (
            <Link
              href="/course/manage"
              className="px-4 py-2 rounded-lg text-sm text-[#A2FE00] hover:bg-white/5 transition-colors flex items-center gap-2"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                border: '1px solid rgba(162, 254, 0, 0.3)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              Manage
            </Link>
          )}
        </div>

        <div className="hidden lg:block mb-6 px-0">
          <div
            className="flex items-center h-[42px] rounded-[10px] px-[18px] max-w-[600px]"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.11)',
              backdropFilter: 'blur(23px)',
            }}
          >
            <svg
              className="w-4 h-4 flex-shrink-0 mr-3"
              fill="none"
              stroke="#9CA3AF"
              viewBox="0 0 24 24"
              style={{ width: '15.31px', height: '16px' }}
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
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF] text-sm"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontSize: '14px',
                lineHeight: '1.43em',
              }}
            />
          </div>
        </div>

        <div className="lg:hidden mb-5 px-5">
          <div
            className="flex items-center h-[42px] rounded-[10px] px-[18px]"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.11)',
              backdropFilter: 'blur(23px)',
            }}
          >
            <svg
              className="w-4 h-4 flex-shrink-0 mr-3"
              fill="none"
              stroke="#9CA3AF"
              viewBox="0 0 24 24"
              style={{ width: '15.31px', height: '16px' }}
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
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF] text-sm"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontSize: '14px',
                lineHeight: '1.43em',
              }}
            />
          </div>
        </div>

        <div className="px-5 lg:px-0 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex gap-[10px] overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5 lg:mx-0 lg:px-0">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className="px-4 py-1.5 rounded-[10px] flex-shrink-0 text-sm"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: activeCategory === category.id ? 500 : 400,
                    lineHeight: '1.7142857142857142em',
                    textAlign: 'center',
                    background: activeCategory === category.id
                      ? 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                      : 'linear-gradient(135deg, rgba(26, 38, 26, 0.9) 0%, rgba(20, 30, 20, 0.8) 100%)',
                    border: activeCategory === category.id
                      ? '1px solid rgba(162, 254, 0, 0.6)'
                      : '1px solid rgba(0, 139, 1, 0.5)',
                    boxShadow: activeCategory === category.id
                      ? '0px 0px 20px rgba(162, 254, 0, 0.3), 0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px 1px 0px rgba(255, 255, 255, 0.2)'
                      : 'inset 0px 1px 0px rgba(255, 255, 255, 0.05), inset 0px -1px 2px rgba(0, 0, 0, 0.2)',
                    color: activeCategory === category.id ? '#090B09' : '#DDFFE2',
                    textShadow: activeCategory !== category.id
                      ? '0px 1px 3px rgba(0, 0, 0, 0.3)'
                      : 'none',
                  }}
                >
                  {category.label}
                </motion.button>
              ))}
            </div>

            <div className="hidden lg:flex gap-2 items-center">
              <div className="flex gap-2">
                {levels.map((level) => (
                  <motion.button
                    key={level.id}
                    onClick={() => setActiveLevel(level.id)}
                    className="px-3 py-1.5 rounded-[10px] text-sm"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: activeLevel === level.id ? 500 : 400,
                      background: activeLevel === level.id
                        ? 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                        : 'linear-gradient(135deg, rgba(26, 38, 26, 0.9) 0%, rgba(20, 30, 20, 0.8) 100%)',
                      border: activeLevel === level.id
                        ? '1px solid rgba(162, 254, 0, 0.6)'
                        : '1px solid rgba(0, 139, 1, 0.5)',
                      boxShadow: activeLevel === level.id
                        ? '0px 0px 16px rgba(162, 254, 0, 0.25), inset 0px 1px 0px rgba(255, 255, 255, 0.2)'
                        : 'inset 0px 1px 0px rgba(255, 255, 255, 0.05), inset 0px -1px 2px rgba(0, 0, 0, 0.2)',
                      color: activeLevel === level.id ? '#090B09' : '#DDFFE2',
                    }}
                  >
                    {level.label}
                  </motion.button>
                ))}
              </div>
              <div className="relative sort-dropdown-container">
                <button
                  onClick={() => setShowSortDropdown(!showSortDropdown)}
                  className="px-[18px] py-0 rounded-[10px] flex items-center justify-between"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.11)',
                    backdropFilter: 'blur(23px)',
                    border: '1px solid',
                    borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1',
                    height: '40px',
                    cursor: 'pointer',
                    minWidth: '150px',
                  }}
                >
                  <span
                    className="text-[#D1D5DB]"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 400,
                      fontSize: '14px',
                      lineHeight: '1.43em',
                    }}
                  >
                    {selectedSortLabel}
                  </span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#D1D5DB"
                    strokeWidth="2"
                    style={{ transform: showSortDropdown ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {showSortDropdown && (
                  <div
                    className="absolute top-full left-0 mt-1 rounded-[10px] z-50 overflow-hidden min-w-[150px]"
                    style={{
                      backgroundColor: 'rgba(20, 22, 20, 0.95)',
                      backdropFilter: 'blur(23px)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.3)',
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
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: sortBy === option.value ? 500 : 400,
                          fontSize: '14px',
                          lineHeight: '1.43em',
                          color: sortBy === option.value ? '#A2FE00' : '#D1D5DB',
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:hidden flex gap-2 mt-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5">
              {levels.map((level) => (
                <motion.button
                  key={level.id}
                  onClick={() => setActiveLevel(level.id)}
                  className="px-3 py-1.5 rounded-[10px] flex-shrink-0 text-xs"
                  whileTap={{ scale: 0.95 }}
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: activeLevel === level.id ? 500 : 400,
                    background: activeLevel === level.id
                      ? 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                      : 'linear-gradient(135deg, rgba(26, 38, 26, 0.9) 0%, rgba(20, 30, 20, 0.8) 100%)',
                    border: activeLevel === level.id
                      ? '1px solid rgba(162, 254, 0, 0.6)'
                      : '1px solid rgba(0, 139, 1, 0.5)',
                    boxShadow: activeLevel === level.id
                      ? '0px 0px 16px rgba(162, 254, 0, 0.25)'
                      : 'inset 0px 1px 0px rgba(255, 255, 255, 0.05)',
                    color: activeLevel === level.id ? '#090B09' : '#DDFFE2',
                  }}
                >
                  {level.label}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 lg:px-0">
          {paginatedItems.length > 0 ? (
            <>
              {/* Mobile course cards - horizontal layout */}
              <div className="flex flex-col gap-3 lg:hidden">
                {paginatedItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.03, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    <Link
                      href={`/course/${item.id}`}
                      className="flex gap-3 rounded-[10px] overflow-hidden p-3 group relative"
                      style={{
                        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.03) 100%)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.2)',
                      }}
                    >
                      <div
                        className="shrink-0 w-[110px] h-[110px] rounded-[8px] overflow-hidden relative"
                        style={{ backgroundColor: '#1a1c1a' }}
                      >
                        {item.thumbnail_url ? (
                          <img
                            src={item.thumbnail_url}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                          </div>
                        )}
                        <div
                          className="absolute top-2 left-2 px-1.5 py-0.5 rounded-[4px]"
                          style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.75)',
                            backdropFilter: 'blur(8px)',
                          }}
                        >
                          <span
                            className="text-white text-[10px]"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              fontWeight: 500,
                            }}
                          >
                            {item.level}
                          </span>
                        </div>
                        {item.duration && (
                          <div
                            className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-[4px] flex items-center gap-1"
                            style={{
                              backgroundColor: 'rgba(0, 0, 0, 0.75)',
                              backdropFilter: 'blur(8px)',
                            }}
                          >
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                            <span
                              className="text-[#A2FE00] text-[10px]"
                              style={{
                                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                fontWeight: 500,
                              }}
                            >
                              {item.duration}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col flex-1 min-w-0 py-0.5">
                        <span
                          className="text-[#BED8C2] text-[11px] mb-1"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            fontWeight: 400,
                          }}
                        >
                          {item.category}
                        </span>

                        <h3
                          className="text-[#F3F4F6] text-[15px] leading-[1.3] line-clamp-2 mb-1 group-hover:text-[#A2FE00] transition-colors duration-200"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            fontWeight: 500,
                          }}
                        >
                          {item.title}
                        </h3>

                        <p
                          className="text-[#9CA3AF] text-[12px] line-clamp-1 mb-auto"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            fontWeight: 400,
                          }}
                        >
                          {item.description}
                        </p>

                        <div className="flex items-center justify-between mt-2">
                          <span
                            className="text-[#595959] text-[11px]"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            }}
                          >
                            {item.instructor}
                          </span>
                          {item.rating && (
                            <div className="flex items-center gap-1">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="#A2FE00" stroke="#A2FE00" strokeWidth="2">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                              <span
                                className="text-[#A2FE00] text-[11px]"
                                style={{
                                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                  fontWeight: 500,
                                }}
                              >
                                {item.rating}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div
                        className="absolute left-0 bottom-0 w-full h-[2px] scale-x-0 group-hover:scale-x-100 transition-transform duration-200"
                        style={{
                          background: 'linear-gradient(90deg, rgba(0, 139, 1, 0.8), rgba(162, 254, 0, 1), rgba(0, 139, 1, 0.8))',
                          transformOrigin: 'center',
                        }}
                      />
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Desktop course cards - grid layout */}
              <div className="hidden lg:grid grid-cols-2 xl:grid-cols-3 gap-6">
                {paginatedItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    <Link
                      href={`/course/${item.id}`}
                      className="block rounded-[12px] overflow-hidden group relative"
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
                      <div
                        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                          background: 'radial-gradient(circle at center 30%, rgba(162, 254, 0, 0.08) 0%, transparent 60%)',
                        }}
                      />

                      <div
                        className="relative w-full h-[200px] overflow-hidden"
                        style={{
                          backgroundColor: '#1a1c1a',
                        }}
                      >
                        {item.thumbnail_url ? (
                          <img
                            src={item.thumbnail_url}
                            alt={item.title}
                            className="transition-transform duration-500 ease-out group-hover:scale-105"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="1.5">
                              <polygon points="5 3 19 12 5 21 5 3" />
                            </svg>
                          </div>
                        )}
                        <div
                          className="absolute top-3 right-3 px-2.5 py-1 rounded-[6px] flex items-center gap-1.5"
                          style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.75)',
                            backdropFilter: 'blur(12px)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                          <span
                            className="text-[#A2FE00] text-xs"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              fontWeight: 500,
                            }}
                          >
                            {item.duration || 'Video'}
                          </span>
                        </div>
                        <div
                          className="absolute top-3 left-3 px-2.5 py-1 rounded-[6px]"
                          style={{
                            backgroundColor: 'rgba(0, 0, 0, 0.75)',
                            backdropFilter: 'blur(12px)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          <span
                            className="text-white text-xs"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              fontWeight: 500,
                            }}
                          >
                            {item.level}
                          </span>
                        </div>

                        <div
                          className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
                          style={{
                            background: 'linear-gradient(to top, rgba(20, 22, 20, 0.8) 0%, transparent 100%)',
                          }}
                        />
                      </div>

                      <div className="p-5 relative">
                        <div className="mb-2">
                          <span
                            className="text-[#BED8C2] text-xs"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              fontWeight: 400,
                            }}
                          >
                            {item.category}
                          </span>
                        </div>

                        <h3
                          className="text-[#F3F4F6] mb-2 line-clamp-2 text-lg group-hover:text-[#A2FE00] transition-colors duration-300"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            fontWeight: 500,
                            lineHeight: '1.28em',
                          }}
                        >
                          {item.title}
                        </h3>

                        <p
                          className="text-[#9CA3AF] mb-4 line-clamp-2 text-sm"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            fontWeight: 400,
                            lineHeight: '1.5em',
                          }}
                        >
                          {item.description}
                        </p>

                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="text-[#595959]"
                              style={{
                                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              }}
                            >
                              {item.instructor}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            {item.views > 0 && (
                              <div className="flex items-center gap-1">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#595959" strokeWidth="2">
                                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                                <span
                                  className="text-[#595959]"
                                  style={{
                                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                  }}
                                >
                                  {item.views.toLocaleString()}
                                </span>
                              </div>
                            )}
                            {item.rating && (
                              <div className="flex items-center gap-1">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="#A2FE00" stroke="#A2FE00" strokeWidth="2">
                                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                                <span
                                  className="text-[#A2FE00]"
                                  style={{
                                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                                    fontWeight: 500,
                                  }}
                                >
                                  {item.rating}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-[#212922]">
                          <p
                            className="text-[#595959] text-xs"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              fontWeight: 400,
                            }}
                          >
                            {formatDate(item.created_at)}
                          </p>
                        </div>
                      </div>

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
            </>
          ) : (
            <div className="text-center py-20">
              <p
                className="text-[#9CA3AF] text-lg"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                }}
              >
                No courses found matching your filters.
              </p>
            </div>
          )}

          {totalPages > 0 && (
            <div className="flex items-center gap-1 justify-center mt-8 lg:mt-10">
              {currentPage > 1 && (
                <motion.button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="h-9 px-4 pl-4 pr-[10px] rounded-[8px] flex items-center gap-1"
                  whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    color: '#F3F4F6',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                  <span
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                      fontSize: '12px',
                      lineHeight: '1.67em',
                    }}
                  >
                    Previous
                  </span>
                </motion.button>
              )}
              {getPageNumbers().map((page, index) => (
                page === '...' ? (
                  <span key={`ellipsis-${index}`} className="w-9 h-9 flex items-center justify-center text-[#595959]">
                    ...
                  </span>
                ) : (
                  <motion.button
                    key={page}
                    onClick={() => setCurrentPage(page as number)}
                    className="w-10 h-9 rounded-[8px] flex items-center justify-center"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    style={{
                      background: currentPage === page
                        ? 'linear-gradient(135deg, rgba(0, 139, 1, 1) 0%, rgba(162, 254, 0, 1) 100%)'
                        : 'rgba(255, 255, 255, 0.04)',
                      color: currentPage === page ? '#090B09' : '#F3F4F6',
                      border: currentPage === page
                        ? '1px solid rgba(162, 254, 0, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.08)',
                      boxShadow: currentPage === page
                        ? '0px 0px 16px rgba(162, 254, 0, 0.35), inset 0px 1px 0px rgba(255, 255, 255, 0.2)'
                        : 'none',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: currentPage === page ? 600 : 400,
                      fontSize: '13px',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {page}
                  </motion.button>
                )
              ))}
              {currentPage < totalPages && (
                <motion.button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="h-9 px-4 pl-4 pr-[10px] rounded-[8px] flex items-center gap-1"
                  whileHover={{ scale: 1.05, backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    color: '#F3F4F6',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                      fontSize: '12px',
                      lineHeight: '1.67em',
                    }}
                  >
                    Next
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </motion.button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
