'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function NavigationHeader() {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle search logic here
    console.log('Searching for:', searchQuery);
  };

  return (
    <header 
      className="w-full border-b"
      style={{
        backgroundColor: '#070A07',
        borderBottomColor: '#212922',
        borderBottomWidth: '1px',
        height: '71px',
        backdropFilter: 'blur(10.9px)',
      }}
    >
      <div className="container mx-auto px-5 h-full">
        <div className="flex items-center justify-center gap-8 md:gap-16 h-full flex-wrap md:flex-nowrap">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-[170px] h-[29px] flex items-center justify-center relative">
              <Image
                src="/images/ai_logo.png"
                alt="AI Alpha Intel Logo"
                fill
                className="object-contain"
              />
            </div>
            {/* <span 
              className="text-white font-bold"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontSize: '18.88px',
                lineHeight: '1.5em',
                letterSpacing: '5%',
              }}
            >
              ALPHA INTEL
            </span> */}
          </Link>

          {/* Search Bar */}
          <div className="flex-shrink-0 w-full md:w-[663px] max-w-[663px]">
            <form onSubmit={handleSearch} className="relative h-full">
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
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for something…"
                  className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF]"
                  style={{
                    fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    fontSize: '14px',
                    lineHeight: '1.43em',
                  }}
                />
              </div>
            </form>
          </div>

          {/* Navigation Buttons */}
          <nav className="flex items-center gap-6 flex-shrink-0">
            <Link
              href="/about"
              className="text-white hover:opacity-80 transition-opacity"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontSize: '14px',
                lineHeight: '1.71em',
              }}
            >
              About
            </Link>
            <Link
              href="/contact"
              className="text-white hover:opacity-80 transition-opacity"
              style={{
                fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                fontSize: '14px',
                lineHeight: '1.71em',
              }}
            >
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

