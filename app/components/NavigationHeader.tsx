'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuthContext } from './auth/AuthProvider';
import { useModal } from './modal/ModalProvider';
import LoginModalContent from './modal/LoginModal';

interface NavigationHeaderProps {
  onMobileMenuToggle?: () => void;
}

export default function NavigationHeader({ onMobileMenuToggle }: NavigationHeaderProps) {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  // Pages where sidebar should not be shown (hide hamburger menu)
  const hideSidebarPages = [
    '/contact',
    '/service-policy',
    '/meet-the-team',
    '/service-offer',
  ];
  
  const shouldHideSidebar = hideSidebarPages.includes(pathname);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle search logic here
    console.log('Searching for:', searchQuery);
  };

  return (
    <>
      {/* Desktop Navigation */}
      <header 
        className="hidden lg:block w-full border-b"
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
            </Link>

            {/* Search Bar */}
            <div className="flex-shrink-0 w-[663px] max-w-[663px]">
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

              {!loading && (
                user ? (
                  <div className="relative">
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#A2FE00] flex items-center justify-center text-black font-medium text-sm">
                        {user.user_metadata?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                    </button>
                    {showUserMenu && (
                      <div
                        className="absolute right-0 top-full mt-2 w-48 rounded-lg py-2 z-50"
                        style={{
                          backgroundColor: 'rgba(20, 22, 20, 0.95)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                        }}
                      >
                        <div className="px-4 py-2 border-b border-gray-700">
                          <p className="text-white text-sm font-medium truncate">
                            {user.user_metadata?.name || user.email}
                          </p>
                          <p className="text-gray-400 text-xs truncate">{user.email}</p>
                        </div>
                        <button
                          onClick={() => {
                            signOut();
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-white/5 transition-colors"
                        >
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => openModal({
                      component: <LoginModalContent onClose={closeModal} />,
                      maxWidth: "440px",
                    })}
                    className="px-4 py-2 rounded-lg text-black font-medium text-sm transition-colors"
                    style={{
                      background: 'linear-gradient(90deg, #008B01 0%, #9BF401 100%)',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                    }}
                  >
                    Login
                  </button>
                )
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Navigation - Matches Figma Design */}
      <header 
        className="lg:hidden w-full"
        style={{
          backgroundColor: '#000000',
          padding: '12px 20px',
        }}
      >
        <div className="flex items-center justify-between w-full">
          {/* Hamburger Menu Button - Hidden on pages without sidebar */}
          {!shouldHideSidebar ? (
            <button
              onClick={onMobileMenuToggle}
              className="w-[22px] h-[22px] flex items-center justify-center text-white hover:opacity-80 transition-opacity"
              aria-label="Toggle menu"
            >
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
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          ) : (
            <div className="w-[22px] h-[22px]" />
          )}
          
          {/* Logo - ALPHA INTEL Text */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-[140px] h-[25px] flex items-center justify-center relative">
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
                fontSize: '16.35px',
                lineHeight: '1.5em',
                letterSpacing: '5%',
              }}
            >
              ALPHA INTEL
            </span> */}
          </Link>

          {/* User Icon */}
          {!loading && (
            user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-[22px] h-[22px] flex items-center justify-center"
                  aria-label="User menu"
                >
                  <div className="w-6 h-6 rounded-full bg-[#A2FE00] flex items-center justify-center text-black font-medium text-xs">
                    {user.user_metadata?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                </button>
                {showUserMenu && (
                  <div
                    className="absolute right-0 top-full mt-2 w-48 rounded-lg py-2 z-50"
                    style={{
                      backgroundColor: 'rgba(20, 22, 20, 0.95)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <div className="px-4 py-2 border-b border-gray-700">
                      <p className="text-white text-sm font-medium truncate">
                        {user.user_metadata?.name || user.email}
                      </p>
                      <p className="text-gray-400 text-xs truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        signOut();
                        setShowUserMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-white/5 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => openModal({
                  component: <LoginModalContent onClose={closeModal} />,
                  maxWidth: "440px",
                })}
                className="w-[22px] h-[22px] flex items-center justify-center text-white hover:opacity-80 transition-opacity"
                aria-label="Login"
              >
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
                  <circle cx="12" cy="12" r="10"></circle>
                  <circle cx="12" cy="10" r="3"></circle>
                  <path d="M7 20.5c.5-2.5 2-4.5 5-4.5s4.5 2 5 4.5"></path>
                </svg>
              </button>
            )
          )}
        </div>
      </header>
    </>
  );
}

