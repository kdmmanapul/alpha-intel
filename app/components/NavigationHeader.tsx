'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuthContext } from './auth/AuthProvider';
import { useModal } from './modal/ModalProvider';
import LoginModalContent from './modal/LoginModal';

interface NavigationHeaderProps {
  onMobileMenuToggle?: () => void;
}

/**
 * Keeps the header search box in step with the home page's `?search=` param.
 * Lives behind its own Suspense boundary so useSearchParams does not force
 * every statically rendered page into client-side rendering.
 */
function HomeSearchParamSync({ onChange }: { onChange: (value: string) => void }) {
  const pathname = usePathname();
  const searchParam = useSearchParams().get('search') ?? '';

  useEffect(() => {
    if (pathname === '/') onChange(searchParam);
  }, [pathname, searchParam, onChange]);

  return null;
}

export default function NavigationHeader({ onMobileMenuToggle }: NavigationHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuthContext();
  const { openModal, closeModal } = useModal();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showUserMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const insideDesktop = menuRef.current?.contains(target);
      const insideMobile = mobileMenuRef.current?.contains(target);
      if (!insideDesktop && !insideMobile) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu]);

  // Pages where sidebar should not be shown (hide hamburger menu)
  const hideSidebarPages = [
    '/contact-us',
    '/services',
    '/service-policy',
    '/meet-the-team',
    '/service-offer',
  ];
  
  const shouldHideSidebar = hideSidebarPages.includes(pathname);
  const [searchQuery, setSearchQuery] = useState('');

  // Article search lives on the home page; send the query there via the URL.
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/?search=${encodeURIComponent(query)}` : '/');
  };

  return (
    <>
      <Suspense fallback={null}>
        <HomeSearchParamSync onChange={setSearchQuery} />
      </Suspense>

      {/* Desktop Navigation */}
      <header
        className="hidden lg:block w-full relative z-50"
        style={{
          backgroundColor: 'rgba(7, 10, 7, 0.95)',
          height: '71px',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {/* Bottom border with subtle glow */}
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(33, 41, 34, 0.8) 20%, rgba(162, 254, 0, 0.15) 50%, rgba(33, 41, 34, 0.8) 80%, transparent 100%)',
          }}
        />
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/3 h-px"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(162, 254, 0, 0.2) 50%, transparent 100%)',
            filter: 'blur(1px)',
          }}
        />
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
              <form onSubmit={handleSearch} className="relative h-full group">
                <div
                  className="flex items-center h-[42px] rounded-[10px] px-[18px] transition-all duration-200"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    backdropFilter: 'blur(23px)',
                    WebkitBackdropFilter: 'blur(23px)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <svg
                    className="w-4 h-4 flex-shrink-0 mr-3 transition-colors duration-200 group-focus-within:stroke-[#A2FE00]"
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
                    placeholder="Search articles…"
                    aria-label="Search articles"
                    enterKeyHint="search"
                    className="flex-1 bg-transparent outline-none text-white placeholder-[#9CA3AF]"
                    style={{
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      fontSize: '14px',
                      lineHeight: '1.43em',
                    }}
                  />
                </div>
                {/* Focus glow effect */}
                <div
                  className="absolute inset-0 rounded-[10px] opacity-0 group-focus-within:opacity-100 transition-opacity duration-200 pointer-events-none"
                  style={{
                    boxShadow: '0 0 0 1px rgba(162, 254, 0, 0.3), 0 0 20px rgba(162, 254, 0, 0.1)',
                  }}
                />
              </form>
            </div>

            {/* Navigation Buttons */}
            <nav className="flex items-center gap-6 flex-shrink-0">
              <Link
                href="/about"
                className="text-white relative group"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontSize: '14px',
                  lineHeight: '1.71em',
                }}
              >
                <span className="relative z-10 transition-colors duration-200 group-hover:text-[#A2FE00]">About</span>
                <span
                  className="absolute bottom-0 left-0 w-0 h-[1px] group-hover:w-full transition-all duration-300"
                  style={{
                    background: 'linear-gradient(90deg, rgba(162, 254, 0, 0.8), rgba(0, 139, 1, 0.6))',
                  }}
                />
              </Link>
              <Link
                href="/services"
                className="text-white relative group"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontSize: '14px',
                  lineHeight: '1.71em',
                }}
              >
                <span className="relative z-10 transition-colors duration-200 group-hover:text-[#A2FE00]">Services</span>
                <span
                  className="absolute bottom-0 left-0 w-0 h-[1px] group-hover:w-full transition-all duration-300"
                  style={{
                    background: 'linear-gradient(90deg, rgba(162, 254, 0, 0.8), rgba(0, 139, 1, 0.6))',
                  }}
                />
              </Link>
              <Link
                href="/contact-us"
                className="text-white relative group"
                style={{
                  fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                  fontSize: '14px',
                  lineHeight: '1.71em',
                }}
              >
                <span className="relative z-10 transition-colors duration-200 group-hover:text-[#A2FE00]">Contact Us</span>
                <span
                  className="absolute bottom-0 left-0 w-0 h-[1px] group-hover:w-full transition-all duration-300"
                  style={{
                    background: 'linear-gradient(90deg, rgba(162, 254, 0, 0.8), rgba(0, 139, 1, 0.6))',
                  }}
                />
              </Link>

              {!loading && (
                user ? (
                  <div className="relative" ref={menuRef}>
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity"
                    >
                      {user.user_metadata?.avatar_url ? (
                        <Image
                          src={user.user_metadata.avatar_url}
                          alt="Profile"
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#A2FE00] flex items-center justify-center text-black font-medium text-sm">
                          {user.user_metadata?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                      )}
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
                            void signOut().then(() => window.location.replace("/"));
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
                  <motion.button
                    onClick={() => openModal({
                      component: <LoginModalContent onClose={closeModal} />,
                      maxWidth: "440px",
                    })}
                    className="px-4 py-2 rounded-lg text-black font-medium text-sm relative overflow-hidden"
                    style={{
                      background: 'linear-gradient(135deg, #008B01 0%, #9BF401 100%)',
                      fontFamily: 'var(--font-space-grotesk), system-ui, sans-serif',
                      boxShadow: '0px 2px 8px rgba(162, 254, 0, 0.2)',
                    }}
                    whileHover={{
                      scale: 1.03,
                      boxShadow: '0px 4px 16px rgba(162, 254, 0, 0.35)',
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    Login
                  </motion.button>
                )
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Navigation - Matches Figma Design */}
      <header
        className="lg:hidden w-full relative z-50"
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
              <div className="relative" ref={mobileMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="w-[22px] h-[22px] flex items-center justify-center"
                  aria-label="User menu"
                >
                  {user.user_metadata?.avatar_url ? (
                    <Image
                      src={user.user_metadata.avatar_url}
                      alt="Profile"
                      width={24}
                      height={24}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#A2FE00] flex items-center justify-center text-black font-medium text-xs">
                      {user.user_metadata?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  )}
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
                        void signOut().then(() => window.location.replace("/"));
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

