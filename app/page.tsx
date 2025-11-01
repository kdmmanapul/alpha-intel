'use client';

import { useState } from 'react';
import Link from 'next/link';
import FeaturedCarousel from './components/FeaturedCarousel';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'breaking', label: 'Breaking News' },
  { id: 'trending', label: 'Trending' },
  { id: 'news', label: 'News' },
  { id: 'altcoins', label: 'Altcoins' },
  { id: 'technology', label: 'Technology' },
  { id: 'web3', label: 'Web3' },
  { id: 'regulation', label: 'Regulation' },
  { id: 'ai', label: 'AI' },
];

const featuredArticles = [
  {
    id: 1,
    title: 'Pasar Kripto Menguat Usai Trump Naikkan Tarif Kanada, Investor…',
    date: 'October 26, 2025 | 12:00 WIB',
    category: 'News - Breaking News',
    image: '/images/carousel/featured-article-1.png',
    fullTitle: 'Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.',
  },
  {
    id: 2,
    title: 'Trump Naikkan Tarif Kanada 10% Usai Tuding Iklan Reagan "Palsu d…',
    date: 'October 26, 2025 | 05:19 WIB',
    category: 'News - Breaking News',
    image: '/images/carousel/featured-article-2.png',
    fullTitle: 'Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.',
  },
  {
    id: 3,
    title: 'AS dan Tiongkok Sepakat Akhiri Perang Dagang, Trump dan Xi Siap…',
    date: 'October 26, 2025 | 18:35 WIB',
    category: 'News - Breaking News',
    image: '/images/carousel/featured-article-3.png',
    fullTitle: 'US and China Agree to End Trade War, Trump and Xi Ready to Sign Major Agreement.',
  },
  {
    id: 4,
    title: 'Trump Naikkan Tarif Kanada 10% Usai Tuding Iklan Reagan "Palsu d…',
    date: 'October 26, 2025 | 05:19 WIB',
    category: 'News - Breaking News',
    image: '/images/carousel/featured-article-2.png',
    fullTitle: 'Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.',
  },
  {
    id: 5,
    title: 'AS dan Tiongkok Sepakat Akhiri Perang Dagang, Trump dan Xi Siap…',
    date: 'October 26, 2025 | 18:35 WIB',
    category: 'News - Breaking News',
    image: '/images/carousel/featured-article-3.png',
    fullTitle: 'US and China Agree to End Trade War, Trump and Xi Ready to Sign Major Agreement.',
  },
];

const articles = [
  {
    id: 1,
    title: 'Crypto Market Strengthens After Trump Raises Tariffs on Canada, Investors Hunt for Digital Assets.',
    date: 'October 26, 2025 | 14:51 WIB',
    category: 'News - Breaking News',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 2,
    title: 'Video Platform Rumble Partners with Tether to Launch Bitcoin Tip...',
    date: 'October 26, 2025 | 14:51 WIB',
    category: 'News - Breaking News',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 3,
    title: 'Crypto Market Strengthens After Trump Raises Tariffs on Canada, I...',
    date: 'October 26, 2025 | 14:51 WIB',
    category: 'News',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 4,
    title: 'Video Platform Rumble Partners with Tether to Launch Bitcoin Tip...',
    date: 'October 26, 2025 | 14:51 WIB',
    category: 'News',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 5,
    title: 'Crypto Market Strengthens After Trump Raises Tariffs on Canada, I...',
    date: 'October 26, 2025 | 14:51 WIB',
    category: 'News',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 6,
    title: 'Video Platform Rumble Partners with Tether to Launch Bitcoin Tip...',
    date: 'October 26, 2025 | 14:51 WIB',
    category: 'News',
    image: '/images/carousel/featured-article-2.png',
  },
];

const trendingArticles = [
  {
    id: 1,
    title: 'SynFutures Luncurkan Kontrak Perpetual untu...',
    category: 'Web3',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 2,
    title: 'SynFutures Luncurkan Kontrak Perpetual untu...',
    category: 'Web3',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 3,
    title: 'SynFutures Luncurkan Kontrak Perpetual untu...',
    category: 'Web3',
    image: '/images/carousel/featured-article-2.png',
  },
  {
    id: 4,
    title: 'SynFutures Luncurkan Kontrak Perpetual untu...',
    category: 'Web3',
    image: '/images/carousel/featured-article-2.png',
  },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  return (
    <div 
      className="min-h-screen lg:p-[30px]"
      style={{ backgroundColor: '#141614' }}
    >
      <div className="container mx-auto">
        {/* Mobile Search Section - Only visible on mobile */}
        <div className="lg:hidden w-full" style={{ backgroundColor: '#000000', borderBottom: '1px solid #212922' }}>
          <div className="px-5 py-2.5 pb-5">
            {/* Search Bar Container */}
            <div className="flex items-center gap-5 mb-5">
              <div 
                className="flex-1 flex items-center h-[42px] rounded-[10px] px-[18px]"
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
                  placeholder="Search for something…"
                  className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF] text-sm"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontSize: '14px',
                    lineHeight: '1.43em',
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
                href="/research"
                className="flex-1 flex items-center justify-center py-2.5 border-b-2 border-[#77BC02]"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px',
                  lineHeight: '1.71em',
                  color: '#F3F4F6',
                }}
              >
                Browse Articles
              </Link>
              <Link
                href="/research"
                className="flex-1 flex items-center justify-center py-2.5 border-b-2 border-[#595959]"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px',
                  lineHeight: '1.71em',
                  color: '#595959',
                }}
              >
                Research
              </Link>
              <Link
                href="/course"
                className="flex-1 flex items-center justify-center py-2.5 border-b-2 border-[#595959]"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontWeight: 500,
                  fontSize: '14px',
                  lineHeight: '1.71em',
                  color: '#595959',
                }}
              >
                Course
              </Link>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-5 px-5 lg:px-0">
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
        </div>

        {/* Main Content Area */}
        <div className="flex flex-col lg:flex-row gap-[18px] lg:gap-[30px] px-5 lg:px-0">
          {/* Left Column - Main Articles */}
          <div className="flex-1 w-full lg:w-auto lg:max-w-[767px]">
            {/* Sort/Filter Options - Hidden on mobile */}
            <div className="hidden lg:flex flex-col sm:flex-row gap-2 sm:gap-[10px] mb-5 w-full sm:w-auto sm:max-w-[521.66px]">
              <div
                className="flex-1 px-[18px] py-0 rounded-[10px] flex items-center justify-between"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.11)',
                  backdropFilter: 'blur(23px)',
                  border: '1px solid',
                  borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1',
                  height: '40px',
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
                  Sort by: Latest
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
              <div
                className="flex-1 px-[18px] py-0 rounded-[10px] flex items-center justify-between"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.11)',
                  backdropFilter: 'blur(23px)',
                  border: '1px solid',
                  borderImage: 'linear-gradient(153deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 80%), linear-gradient(-34deg, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 17%) 1',
                  height: '40px',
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
                  Date: All
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="2">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
            </div>

            {/* Featured Carousel */}
            <div className="-mx-5 lg:mx-0 px-5 lg:px-0">
              <FeaturedCarousel articles={featuredArticles} />
            </div>

            {/* Articles Grid - Hidden on mobile, shown on desktop */}
            <div className="hidden lg:block space-y-5">
              <div className="grid grid-cols-2 gap-4">
                {articles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/article/${article.id}`}
                    className="rounded-[10px] overflow-hidden p-5"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      backdropFilter: 'blur(15px)',
                    }}
                  >
                    <div
                      className="rounded-[6px] mb-4 overflow-hidden h-[187px]"
                      style={{
                        width: '100%',
                        backgroundColor: '#2D2D2D',
                        position: 'relative',
                      }}
                    >
                      <img
                        src={article.image}
                        alt={article.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    </div>
                    <div className="mb-1">
                      <span
                        className="text-[#BED8C2] text-sm"
                        style={{
                          fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                          fontWeight: 400,
                          lineHeight: '1.71em',
                          textShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        {article.category}
                      </span>
                    </div>
                    <h3
                      className="text-[#F3F4F6] mb-2 line-clamp-2 text-xl"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 500,
                        lineHeight: '1.28em',
                      }}
                    >
                      {article.title}
                    </h3>
                    <p
                      className="text-[#595959] text-xs"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 400,
                        fontSize: '12px',
                        lineHeight: '1.67em',
                      }}
                    >
                      {article.date}
                    </p>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center gap-1 justify-center mt-5">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                  style={{
                    backgroundColor: currentPage === 1 ? '#A2FE00' : 'rgba(255, 255, 255, 0)',
                    color: currentPage === 1 ? '#090B09' : '#F3F4F6',
                  }}
                >
                  1
                </button>
                <button
                  onClick={() => setCurrentPage(2)}
                  className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                  style={{
                    backgroundColor: currentPage === 2 ? '#A2FE00' : 'rgba(255, 255, 255, 0)',
                    color: currentPage === 2 ? '#090B09' : '#F3F4F6',
                  }}
                >
                  2
                </button>
                <button
                  onClick={() => setCurrentPage(3)}
                  className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                  style={{
                    backgroundColor: currentPage === 3 ? '#A2FE00' : 'rgba(255, 255, 255, 0)',
                    color: currentPage === 3 ? '#090B09' : '#F3F4F6',
                  }}
                >
                  3
                </button>
                <button className="w-9 h-9 flex items-center justify-center">
                  <span className="text-[#F3F4F6]">...</span>
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(10, currentPage + 1))}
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
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="flex-shrink-0 w-full lg:w-auto lg:max-w-[490.66px]">
            <div className="space-y-4 lg:space-y-[25px] mt-[18px] lg:mt-0">
              {/* Featured Section */}
              <div
                className="rounded-[10px] p-5"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(15px)',
                }}
              >
                <h2
                  className="text-white mb-4 text-[22px]"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                    lineHeight: '1.02em',
                  }}
                >
                  Featured
                </h2>
                <img
                  src="/images/carousel/featured-article-3.png"
                  alt="US and China Agree to End Trade War, Trump and Xi Ready to Sign Major Agreement."
                  className="rounded-[6px] mb-4 object-cover w-full h-[187px]"
                />
                <div className="mb-1">
                  <span
                    className="text-[#BED8C2] text-sm"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 400,
                      lineHeight: '1.71em',
                      textShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                    }}
                  >
                    News - Breaking News
                  </span>
                </div>
                <h3
                  className="text-[#F3F4F6] mb-2 text-xl"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 500,
                    lineHeight: '1.28em',
                  }}
                >
                  US and China Agree to End Trade War, Trump and Xi Ready to Sign Major Agreement.
                </h3>
                <p
                  className="text-[#595959] text-xs mb-3"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 400,
                    fontSize: '12px',
                    lineHeight: '1.67em',
                  }}
                >
                  October 26, 2025 | 18:35 WIB
                </p>
                <p
                  className="text-[#9CA3AF] text-sm"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 400,
                    fontSize: '12px',
                    lineHeight: '1.67em',
                  }}
                >
                  The US and China have reached an initial consensus on issues of exports, fentanyl, and shipping tariffs, paving the way for Trump and Xi to finalize a major trade deal that could ease global tensions.
          </p>
        </div>

              {/* Top Trending Articles */}
              <div
                className="rounded-[10px] p-5"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(15px)',
                }}
              >
                <h2
                  className="text-white mb-4 text-[22px]"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontWeight: 700,
                    lineHeight: '1.02em',
                  }}
                >
                  Top Trending Articles
                </h2>
                <div className="space-y-3">
                  {trendingArticles.map((article) => (
                    <div key={article.id} className="flex gap-3">
                      <img
                        src={article.image}
                        alt={article.title}
                        className="rounded-[8px] flex-shrink-0 w-[81px] h-[73px] object-cover"
                        style={{
                          backgroundColor: '#2D2D2D',
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="mb-1">
                          <span
                            className="text-[#BED8C2] text-sm"
                            style={{
                              fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                              fontWeight: 400,
                              lineHeight: '1.71em',
                              textShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                            }}
                          >
                            {article.category}
                          </span>
                        </div>
                        <h3
                          className="text-[#F3F4F6] line-clamp-2 text-base"
                          style={{
                            fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                            fontWeight: 500,
                            lineHeight: '1.28em',
                          }}
                        >
                          {article.title}
                        </h3>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Mobile Articles Grid - Appears after sidebar, before footer */}
        <div className="lg:hidden px-5 mt-[18px]">
          <div className="space-y-[18px]">
            <div className="grid grid-cols-1 gap-[18px]">
              {articles.map((article) => (
                <Link
                  key={article.id}
                  href={`/article/${article.id}`}
                  className="rounded-[10px] overflow-hidden p-4"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(15px)',
                  }}
                >
                  <div
                    className="rounded-[6px] mb-4 overflow-hidden h-[140px]"
                    style={{
                      width: '100%',
                      backgroundColor: '#2D2D2D',
                      position: 'relative',
                    }}
                  >
                    <img
                      src={article.image}
                      alt={article.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>
                  <div className="mb-1">
                    <span
                      className="text-[#BED8C2] text-xs"
                      style={{
                        fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                        fontWeight: 400,
                        lineHeight: '1.71em',
                        textShadow: '0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)',
                      }}
                    >
                      {article.category}
                    </span>
                  </div>
                  <h3
                    className="text-[#F3F4F6] mb-2 line-clamp-2 text-base"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 500,
                      lineHeight: '1.28em',
                    }}
                  >
                    {article.title}
                  </h3>
                  <p
                    className="text-[#595959] text-xs"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontWeight: 400,
                      fontSize: '12px',
                      lineHeight: '1.67em',
                    }}
                  >
                    {article.date}
                  </p>
                </Link>
              ))}
            </div>

            {/* Pagination - Mobile */}
            <div className="flex items-center gap-1 justify-center mt-5">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                style={{
                  backgroundColor: currentPage === 1 ? '#A2FE00' : 'rgba(255, 255, 255, 0)',
                  color: currentPage === 1 ? '#090B09' : '#F3F4F6',
                }}
              >
                1
              </button>
              <button
                onClick={() => setCurrentPage(2)}
                className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                style={{
                  backgroundColor: currentPage === 2 ? '#A2FE00' : 'rgba(255, 255, 255, 0)',
                  color: currentPage === 2 ? '#090B09' : '#F3F4F6',
                }}
              >
                2
              </button>
              <button
                onClick={() => setCurrentPage(3)}
                className="w-10 h-9 rounded-[6px] flex items-center justify-center"
                style={{
                  backgroundColor: currentPage === 3 ? '#A2FE00' : 'rgba(255, 255, 255, 0)',
                  color: currentPage === 3 ? '#090B09' : '#F3F4F6',
                }}
              >
                3
              </button>
              <button className="w-9 h-9 flex items-center justify-center">
                <span className="text-[#F3F4F6]">...</span>
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(10, currentPage + 1))}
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
