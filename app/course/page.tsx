'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { courseItems, CourseItem } from './data';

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
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

const types = [
  { id: 'all', label: 'All Types' },
  { id: 'video', label: 'Videos' },
  { id: 'article', label: 'Articles' },
];

export default function CoursePage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeLevel, setActiveLevel] = useState('all');
  const [activeType, setActiveType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('latest');
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const ITEMS_PER_PAGE = 9;

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeLevel, activeType, searchQuery, sortBy]);

  // Close dropdowns when clicking outside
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

  // Filter and sort course items
  const filteredAndSortedItems = useMemo(() => {
    let filtered = [...courseItems];

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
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

    // Filter by level
    if (activeLevel !== 'all') {
      filtered = filtered.filter((item) =>
        item.level.toLowerCase() === activeLevel.toLowerCase()
      );
    }

    // Filter by type
    if (activeType !== 'all') {
      filtered = filtered.filter((item) => item.type === activeType);
    }

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'oldest':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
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
  }, [courseItems, searchQuery, activeCategory, activeLevel, activeType, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedItems = filteredAndSortedItems.slice(startIndex, endIndex);

  // Generate page numbers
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

  return (
    <div
      className="min-h-screen lg:p-[30px]"
      style={{ backgroundColor: '#141614' }}
    >
      <div className="container mx-auto">
        {/* Page Header */}
        <div className="px-5 lg:px-0 mb-8 lg:mb-10">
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
            Learn from expert instructors with our comprehensive collection of videos and articles
          </p>
        </div>

        {/* Search Bar - Desktop */}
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

        {/* Search Bar - Mobile */}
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

        {/* Filters */}
        <div className="px-5 lg:px-0 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Category Filters */}
            <div className="flex gap-[10px] overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5 lg:mx-0 lg:px-0">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className="px-4 py-1.5 rounded-[10px] transition-all flex-shrink-0 text-sm"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: activeCategory === category.id ? 500 : 400,
                    lineHeight: '1.7142857142857142em',
                    textAlign: 'center',
                    background: activeCategory === category.id
                      ? 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                      : 'rgba(26, 38, 26, 0.8)',
                    border: '1px solid #008b01',
                    boxShadow: activeCategory === category.id
                      ? '0px 0px 0px 2px rgba(212, 255, 185, 0.18)'
                      : 'none',
                    color: activeCategory === category.id ? '#090B09' : '#DDFFE2',
                    textShadow: activeCategory !== category.id
                      ? '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)'
                      : 'none',
                  }}
                >
                  {category.label}
                </button>
              ))}
            </div>

            {/* Level and Type Filters - Desktop */}
            <div className="hidden lg:flex gap-2 items-center">
              {/* Level Filter */}
              <div className="flex gap-2">
                {levels.map((level) => (
                  <button
                    key={level.id}
                    onClick={() => setActiveLevel(level.id)}
                    className="px-3 py-1.5 rounded-[10px] transition-all text-sm"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: activeLevel === level.id ? 500 : 400,
                      background: activeLevel === level.id
                        ? 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                        : 'rgba(26, 38, 26, 0.8)',
                      border: '1px solid #008b01',
                      color: activeLevel === level.id ? '#090B09' : '#DDFFE2',
                    }}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
              {/* Type Filter */}
              <div className="flex gap-2">
                {types.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setActiveType(type.id)}
                    className="px-3 py-1.5 rounded-[10px] transition-all text-sm"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: activeType === type.id ? 500 : 400,
                      background: activeType === type.id
                        ? 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                        : 'rgba(26, 38, 26, 0.8)',
                      border: '1px solid #008b01',
                      color: activeType === type.id ? '#090B09' : '#DDFFE2',
                    }}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
              {/* Sort Dropdown */}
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
                    className="absolute top-full left-0 mt-1 rounded-[10px] z-10 overflow-hidden min-w-[150px]"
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

          {/* Level and Type Filters - Mobile */}
          <div className="lg:hidden flex gap-2 mt-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5">
              {levels.map((level) => (
                <button
                  key={level.id}
                  onClick={() => setActiveLevel(level.id)}
                  className="px-3 py-1.5 rounded-[10px] transition-all flex-shrink-0 text-xs"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: activeLevel === level.id ? 500 : 400,
                    background: activeLevel === level.id
                      ? 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                      : 'rgba(26, 38, 26, 0.8)',
                    border: '1px solid #008b01',
                    color: activeLevel === level.id ? '#090B09' : '#DDFFE2',
                  }}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>
          <div className="lg:hidden flex gap-2 mt-2">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-5 px-5">
              {types.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setActiveType(type.id)}
                  className="px-3 py-1.5 rounded-[10px] transition-all flex-shrink-0 text-xs"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: activeType === type.id ? 500 : 400,
                    background: activeType === type.id
                      ? 'linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)'
                      : 'rgba(26, 38, 26, 0.8)',
                    border: '1px solid #008b01',
                    color: activeType === type.id ? '#090B09' : '#DDFFE2',
                  }}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Course Items Grid */}
        <div className="px-5 lg:px-0">
          {paginatedItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {paginatedItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/course/${item.id}`}
                  className="rounded-[10px] overflow-hidden"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(15px)',
                  }}
                >
                  {/* Image */}
                  <div
                    className="relative w-full h-[200px] overflow-hidden"
                    style={{
                      backgroundColor: '#2D2D2D',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    {/* Type Badge */}
                    <div
                      className="absolute top-3 right-3 px-2.5 py-1 rounded-[6px] flex items-center gap-1.5"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        backdropFilter: 'blur(10px)',
                      }}
                    >
                      {item.type === 'video' ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                          <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                      )}
                      <span
                        className="text-[#A2FE00] text-xs"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 500,
                        }}
                      >
                        {item.type === 'video' ? item.duration : item.readTime}
                      </span>
                    </div>
                    {/* Level Badge */}
                    <div
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-[6px]"
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.7)',
                        backdropFilter: 'blur(10px)',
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
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    {/* Category */}
                    <div className="mb-2">
                      <span
                        className="text-[#BED8C2] text-xs"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 400,
                          textShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        {item.category}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      className="text-[#F3F4F6] mb-2 line-clamp-2 text-lg"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 500,
                        lineHeight: '1.28em',
                      }}
                    >
                      {item.title}
                    </h3>

                    {/* Description */}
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

                    {/* Meta Info */}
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
                        {item.views && (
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

                    {/* Date */}
                    <div className="mt-3 pt-3 border-t border-[#212922]">
                      <p
                        className="text-[#595959] text-xs"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 400,
                        }}
                      >
                        {item.date}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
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

          {/* Pagination */}
          {totalPages > 0 && (
            <div className="flex items-center gap-1 justify-center mt-8 lg:mt-10">
              {currentPage > 1 && (
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="h-9 px-4 pl-4 pr-[10px] rounded-[6px] flex items-center gap-1"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0)',
                    color: '#F3F4F6',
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
                </button>
              )}
              {getPageNumbers().map((page, index) => (
                page === '...' ? (
                  <button key={`ellipsis-${index}`} className="w-9 h-9 flex items-center justify-center">
                    <span className="text-[#F3F4F6]">...</span>
                  </button>
                ) : (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page as number)}
                    className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                    style={{
                      backgroundColor: currentPage === page ? '#A2FE00' : 'rgba(255, 255, 255, 0)',
                      color: currentPage === page ? '#090B09' : '#F3F4F6',
                    }}
                  >
                    {page}
                  </button>
                )
              ))}
              {currentPage < totalPages && (
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="h-9 px-4 pl-4 pr-[10px] rounded-[6px] flex items-center gap-1"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0)',
                    color: '#F3F4F6',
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
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

