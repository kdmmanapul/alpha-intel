"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useModal } from "./modal/ModalProvider";
import { useAuthContext } from "./auth/AuthProvider";
import LoginModalContent from "./modal/LoginModal";
import RegisterModalContent from "./modal/RegisterModal";

interface LeftSideNavProps {
  onClose?: () => void;
}

function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      style={{ opacity: 0.6 }}
    >
      <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z" />
    </svg>
  );
}

export default function LeftSideNav({ onClose }: LeftSideNavProps) {
  const { openModal, closeModal } = useModal();
  const { user, loading, signOut, isAdmin, isSuperAdmin, hasCoursesAccess } = useAuthContext();
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/demo') return pathname === '/demo' || pathname === '/';
    return pathname.startsWith(href);
  };

  const isCoursePublicActive = pathname === '/course' || (pathname.startsWith('/course/') && !pathname.includes('/manage') && !pathname.includes('/create') && !pathname.includes('/edit'));
  const isCourseAdminActive = pathname.startsWith('/course/manage') || pathname.startsWith('/course/create') || (pathname.startsWith('/course/') && pathname.includes('/edit'));

  const isRealEstateAdminActive = pathname.startsWith('/admin/real-estate') || pathname.startsWith('/admin/agents');

  const isNetworkActive = pathname === '/network';
  const isNetworkAdminActive = pathname.startsWith('/admin/network');
  const isGiveawaysActive = pathname.startsWith('/giveaways');
  const isGiveawaysAdminActive = pathname.startsWith('/admin/giveaways');
  const isDailyQuestsActive = pathname.startsWith('/daily-quests');
  const isDailyQuestsAdminActive = pathname.startsWith('/admin/daily-quests');
  const isEventsActive = pathname === '/events';
  const isEventsAdminActive = pathname.startsWith('/admin/events');
  const isAccountRecoveryActive = pathname.startsWith('/admin/account-recovery');
  const isProfileActive = pathname === '/profile';

  const isTradesActive = pathname.startsWith('/trades');
  const isTradesList = pathname === '/trades';
  const isTradesCalendar = pathname === '/trades/calendar';
  const isTradesDashboard = pathname === '/trades/dashboard';

  const handleLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  const handleLoginClick = (e: React.MouseEvent) => {
    e.preventDefault();
    openModal({ component: <LoginModalContent onClose={closeModal} />, maxWidth: "440px" });
    if (onClose) {
      onClose();
    }
  };

  return (
    <aside
      className="flex h-full min-h-0 flex-shrink-0 flex-col overflow-hidden"
      style={{
        width: "256px",
        backgroundColor: "#090B09",
        boxShadow: "0px 2px 4px -2px rgba(0, 0, 0, 0.1), 0px 4px 6px -1px rgba(0, 0, 0, 0.1)",
      }}>
      {/* Mobile Close Button */}
      {onClose && (
        <div className="sticky top-0 z-10 flex flex-shrink-0 justify-end border-b border-[#212922] bg-[#090B09] p-4 lg:hidden">
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-white hover:opacity-80 transition-opacity"
            aria-label="Close menu">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* User Section */}
        <div className="flex-shrink-0 px-5 pb-0 pt-[30px]" style={{ width: "256px", minHeight: "194px" }}>
          {!loading && user ? (
            <>
              {/* Logged In State */}
              <div className="flex items-start gap-[6px] mb-6">
                <div className="relative flex-shrink-0">
                  {user.user_metadata?.avatar_url ? (
                    <Image
                      src={user.user_metadata.avatar_url}
                      alt="Profile"
                      width={42}
                      height={42}
                      className="w-[42px] h-[42px] rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-[42px] h-[42px] rounded-full bg-[#A2FE00] flex items-center justify-center">
                      <span className="text-[#090B09] font-bold text-lg">
                        {user.user_metadata?.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col">
                  <p
                    className="text-[#F3F4F6] mb-0"
                    style={{
                      fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                      fontWeight: 500,
                      fontSize: "16px",
                      lineHeight: "1.75em",
                    }}>
                    Welcome, {user.user_metadata?.name?.split(' ')[0] || 'User'}!
                  </p>
                  <p
                    className="text-[#9CA3AF] truncate max-w-[160px]"
                    style={{
                      fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                      fontWeight: 400,
                      fontSize: "12px",
                      lineHeight: "1.67em",
                    }}>
                    {user.email}
                  </p>
                </div>
              </div>

              {/* My Profile Link */}
              <Link
                href="/profile"
                onClick={handleLinkClick}
                className="block w-[216px] rounded-[10px] text-center relative overflow-hidden flex items-center justify-center mb-2"
                style={{
                  border: isProfileActive ? "1px solid rgba(162, 254, 0, 0.4)" : "1px solid rgba(255, 255, 255, 0.1)",
                  padding: "8px 20px",
                  height: "36px",
                  background: isProfileActive ? "rgba(162, 254, 0, 0.1)" : "rgba(255, 255, 255, 0.05)",
                  transition: "all 0.2s ease",
                }}>
                <span
                  className="relative z-10"
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.7142857142857142em",
                    textAlign: "center",
                    color: isProfileActive ? "#A2FE00" : "#D1D5DB",
                  }}>
                  My Profile
                </span>
              </Link>

              {/* Sign Out Button */}
              <button
                onClick={() => {
                  void signOut().then(() => window.location.replace("/"));
                  if (onClose) onClose();
                }}
                className="block w-[216px] rounded-[10px] text-center relative overflow-hidden flex items-center justify-center"
                style={{
                  border: "1px solid #ef4444",
                  padding: "8px 20px",
                  height: "36px",
                }}>
                <div
                  className="absolute inset-0"
                  style={{
                    background: "rgba(239, 68, 68, 0.1)",
                  }}
                />
                <span
                  className="text-red-400 relative z-10"
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.7142857142857142em",
                    textAlign: "center",
                  }}>
                  Sign Out
                </span>
              </button>
            </>
          ) : (
            <>
              {/* Guest State */}
              <div className="flex items-start gap-[6px] mb-6">
                <div className="relative flex-shrink-0">
                  <div className="w-[42px] h-[42px] rounded-full flex items-center justify-center">
                    <div className="w-[35px] h-[35px] rounded-full flex items-center justify-center relative overflow-hidden">
                      <Image
                        src="/images/login_icon.png"
                        alt="Login Icon"
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col">
                  <p
                    className="text-[#F3F4F6] mb-0"
                    style={{
                      fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                      fontWeight: 500,
                      fontSize: "16px",
                      lineHeight: "1.75em",
                    }}>
                    Welcome, Guest!
                  </p>
                  <p
                    className="text-[#9CA3AF]"
                    style={{
                      fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                      fontWeight: 400,
                      fontSize: "12px",
                      lineHeight: "1.67em",
                    }}>
                    Please Log in or Register
                  </p>
                </div>
              </div>

              {/* Log In Button */}
              <button
                onClick={handleLoginClick}
                className="block mb-2 w-[216px] rounded-[10px] text-center flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(19deg, rgba(0, 139, 1, 1) 0%, rgba(155, 244, 1, 1) 100%)",
                  borderImage:
                    "linear-gradient(0deg, rgba(49, 130, 0, 1) 0%, rgba(45, 115, 2, 1) 100%) 1",
                  boxShadow:
                    "0px 0px 0px 2px rgba(212, 255, 185, 0.18), inset 0px -2px 1px 0px rgba(39, 103, 0, 1), inset 0px 1px 1px 0px rgba(255, 255, 255, 0.4)",
                  padding: "8px 20px",
                }}>
                <span
                  className="text-[#090B09]"
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.7142857142857142em",
                    textAlign: "center",
                  }}>
                  Log In
                </span>
              </button>

              {/* Register Button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  openModal({
                    component: <RegisterModalContent onClose={closeModal} />,
                    maxWidth: "540px",
                  });
                  if (onClose) {
                    onClose();
                  }
                }}
                className="block w-[216px] rounded-[10px] text-center relative overflow-hidden flex items-center justify-center"
                style={{
                  border: "1px solid #008b01",
                  padding: "8px 20px",
                  height: "36px",
                }}>
                <div
                  className="absolute inset-0"
                  style={{
                    background: "rgba(26, 38, 26, 0.8)",
                  }}
                />
                <div className="absolute inset-0" />
                <span
                  className="text-[#DDFFE2] relative z-10"
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 700,
                    fontSize: "14px",
                    lineHeight: "1.7142857142857142em",
                    textAlign: "center",
                    textShadow:
                      "0px 1px 3px 1px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)",
                  }}>
                  Register
                </span>
              </button>
            </>
          )}
        </div>

        {/* Separator */}
        <div className="flex-shrink-0 py-6" style={{ height: "49px" }}>
          <div
            className="w-full"
            style={{
              height: "1px",
              borderTop: "1px solid #212922",
            }}
          />
        </div>

        {/* Navigation Section */}
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain pb-4 [scrollbar-gutter:stable] [-webkit-overflow-scrolling:touch]">
          {/* Browse Articles Link */}
          <Link
            href="/demo"
            onClick={handleLinkClick}
            className="flex items-center px-[18px] relative group"
            style={{
              height: "40px",
              backgroundColor: isActive('/demo') ? "rgba(255, 255, 255, 0.08)" : "transparent",
              backdropFilter: isActive('/demo') ? "blur(23px)" : "none",
              transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}>
            {/* Animated left border indicator */}
            <motion.div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: isActive('/demo') ? "60%" : 0,
                opacity: isActive('/demo') ? 1 : 0,
              }}
              transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{
                background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                boxShadow: isActive('/demo') ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
              }}
            />
            {/* Hover gradient background */}
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              style={{
                background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
              }}
            />
            <span
              className={`relative z-10 transition-colors duration-200 ${isActive('/demo') ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
              style={{
                fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                fontWeight: 500,
                fontSize: "14px",
                lineHeight: "1.71em",
              }}>
              Browse Articles
            </span>
          </Link>

          <Link
            href="/giveaways"
            onClick={handleLinkClick}
            className="flex items-center px-[18px] relative group"
            style={{
              height: "40px",
              flexShrink: 0,
              backgroundColor: isGiveawaysActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
              backdropFilter: isGiveawaysActive ? "blur(23px)" : "none",
              transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}>
            <motion.div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: isGiveawaysActive ? "60%" : 0, opacity: isGiveawaysActive ? 1 : 0 }}
              transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{
                background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                boxShadow: isGiveawaysActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
              }}
            />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)" }} />
            <span
              className={`relative z-10 transition-colors duration-200 ${isGiveawaysActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
              style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "1.71em" }}>
              Giveaways
            </span>
          </Link>

          <Link
            href="/daily-quests"
            onClick={handleLinkClick}
            className="flex items-center px-[18px] relative group"
            style={{
              height: "40px",
              flexShrink: 0,
              backgroundColor: isDailyQuestsActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
              backdropFilter: isDailyQuestsActive ? "blur(23px)" : "none",
              transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}>
            <motion.div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: isDailyQuestsActive ? "60%" : 0, opacity: isDailyQuestsActive ? 1 : 0 }}
              transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{ background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)", boxShadow: isDailyQuestsActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none" }}
            />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)" }} />
            <span className={`relative z-10 transition-colors duration-200 ${isDailyQuestsActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`} style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "1.71em" }}>
              Daily Quest
            </span>
          </Link>

          <Link
            href="/events"
            onClick={handleLinkClick}
            className="flex items-center px-[18px] relative group"
            style={{
              height: "40px",
              flexShrink: 0,
              backgroundColor: isEventsActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
              backdropFilter: isEventsActive ? "blur(23px)" : "none",
              transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}>
            <motion.div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: isEventsActive ? "60%" : 0, opacity: isEventsActive ? 1 : 0 }}
              transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{ background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)", boxShadow: isEventsActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none" }}
            />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)" }} />
            <span className={`relative z-10 transition-colors duration-200 ${isEventsActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`} style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "1.71em" }}>
              Live Events
            </span>
          </Link>

          {/* Trade Logs Section - Only visible when logged in */}
          {user && (
            <>
              <Link
                href="/trades"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isTradesActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isTradesActive ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: isTradesActive ? "60%" : 0,
                    opacity: isTradesActive ? 1 : 0,
                  }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{
                    background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                    boxShadow: isTradesActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
                  }}
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{
                    background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
                  }}
                />
                <span
                  className={`relative z-10 transition-colors duration-200 flex items-center gap-2 ${isTradesActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.71em",
                  }}>
                  Trade Logs
                  {!hasCoursesAccess && <LockIcon />}
                </span>
              </Link>

              {/* Trade Logs Subnav */}
              {isTradesActive && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  className="overflow-hidden">
                  <Link
                    href="/trades/dashboard"
                    onClick={handleLinkClick}
                    className="flex items-center pl-8 pr-[18px] relative group"
                    style={{
                      height: "36px",
                      backgroundColor: isTradesDashboard ? "rgba(255, 255, 255, 0.04)" : "transparent",
                      transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                    }}>
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{
                        background: "linear-gradient(90deg, rgba(162, 254, 0, 0.03) 0%, transparent 100%)",
                      }}
                    />
                    <span
                      className={`relative z-10 transition-colors duration-200 ${isTradesDashboard ? "text-[#A2FE00]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                      style={{
                        fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 400,
                        fontSize: "13px",
                        lineHeight: "1.5em",
                      }}>
                      Dashboard
                    </span>
                  </Link>
                  <Link
                    href="/trades"
                    onClick={handleLinkClick}
                    className="flex items-center pl-8 pr-[18px] relative group"
                    style={{
                      height: "36px",
                      backgroundColor: isTradesList ? "rgba(255, 255, 255, 0.04)" : "transparent",
                      transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                    }}>
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{
                        background: "linear-gradient(90deg, rgba(162, 254, 0, 0.03) 0%, transparent 100%)",
                      }}
                    />
                    <span
                      className={`relative z-10 transition-colors duration-200 ${isTradesList ? "text-[#A2FE00]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                      style={{
                        fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 400,
                        fontSize: "13px",
                        lineHeight: "1.5em",
                      }}>
                      Trades
                    </span>
                  </Link>
                  <Link
                    href="/trades/calendar"
                    onClick={handleLinkClick}
                    className="flex items-center pl-8 pr-[18px] relative group"
                    style={{
                      height: "36px",
                      backgroundColor: isTradesCalendar ? "rgba(255, 255, 255, 0.04)" : "transparent",
                      transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                    }}>
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{
                        background: "linear-gradient(90deg, rgba(162, 254, 0, 0.03) 0%, transparent 100%)",
                      }}
                    />
                    <span
                      className={`relative z-10 transition-colors duration-200 ${isTradesCalendar ? "text-[#A2FE00]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                      style={{
                        fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                        fontWeight: 400,
                        fontSize: "13px",
                        lineHeight: "1.5em",
                      }}>
                      Calendar
                    </span>
                  </Link>
                </motion.div>
              )}
            </>
          )}

          {user && (
            <Link
              href="/course"
              onClick={handleLinkClick}
              className="flex items-center px-[18px] relative group"
              style={{
                height: "40px",
                backgroundColor: isCoursePublicActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                backdropFilter: isCoursePublicActive ? "blur(23px)" : "none",
                transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
              }}>
              <motion.div
                className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                initial={{ height: 0, opacity: 0 }}
                animate={{
                  height: isCoursePublicActive ? "60%" : 0,
                  opacity: isCoursePublicActive ? 1 : 0,
                }}
                transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                style={{
                  background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                  boxShadow: isCoursePublicActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
                }}
              />
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{
                  background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
                }}
              />
              <span
                className={`relative z-10 transition-colors duration-200 flex items-center gap-2 ${isCoursePublicActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                style={{
                  fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                  fontWeight: 500,
                  fontSize: "14px",
                  lineHeight: "1.71em",
                }}>
                Course
                {!hasCoursesAccess && <LockIcon />}
              </span>
            </Link>
          )}

          {/* Network Link */}
          <Link
            href="/network"
            onClick={handleLinkClick}
            className="flex items-center px-[18px] relative group"
            style={{
              height: "40px",
              backgroundColor: isNetworkActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
              backdropFilter: isNetworkActive ? "blur(23px)" : "none",
              transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            }}>
            <motion.div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: isNetworkActive ? "60%" : 0,
                opacity: isNetworkActive ? 1 : 0,
              }}
              transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{
                background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                boxShadow: isNetworkActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
              }}
            />
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              style={{
                background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
              }}
            />
            <span
              className={`relative z-10 transition-colors duration-200 ${isNetworkActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
              style={{
                fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                fontWeight: 500,
                fontSize: "14px",
                lineHeight: "1.71em",
              }}>
              KOLs & Partners
            </span>
          </Link>

          {/* Admin Section */}
          {user && isAdmin && (
            <>
              <div className="px-[18px] pt-4 pb-2">
                <span
                  className="text-[#4a4a4a] uppercase tracking-wider"
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 600,
                    fontSize: "10px",
                    letterSpacing: "0.1em",
                  }}>
                  Admin
                </span>
              </div>
              <Link
                href="/article/manage"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isActive('/article') ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isActive('/article') ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: isActive('/article') ? "60%" : 0,
                    opacity: isActive('/article') ? 1 : 0,
                  }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{
                    background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                    boxShadow: isActive('/article') ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
                  }}
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{
                    background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
                  }}
                />
                <span
                  className={`relative z-10 transition-colors duration-200 ${isActive('/article') ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.71em",
                  }}>
                  Articles
                </span>
              </Link>
              <Link
                href="/admin/giveaways"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isGiveawaysAdminActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isGiveawaysAdminActive ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: isGiveawaysAdminActive ? "60%" : 0, opacity: isGiveawaysAdminActive ? 1 : 0 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{ background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)", boxShadow: isGiveawaysAdminActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none" }}
                />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)" }} />
                <span
                  className={`relative z-10 transition-colors duration-200 ${isGiveawaysAdminActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                  style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "1.71em" }}>
                  Giveaways
                </span>
              </Link>
              <Link
                href="/admin/daily-quests"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isDailyQuestsAdminActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isDailyQuestsAdminActive ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: isDailyQuestsAdminActive ? "60%" : 0, opacity: isDailyQuestsAdminActive ? 1 : 0 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{ background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)", boxShadow: isDailyQuestsAdminActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none" }}
                />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)" }} />
                <span className={`relative z-10 transition-colors duration-200 ${isDailyQuestsAdminActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`} style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "1.71em" }}>
                  Daily Quest
                </span>
              </Link>
              <Link
                href="/admin/events"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isEventsAdminActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isEventsAdminActive ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: isEventsAdminActive ? "60%" : 0, opacity: isEventsAdminActive ? 1 : 0 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{ background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)", boxShadow: isEventsAdminActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none" }}
                />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)" }} />
                <span className={`relative z-10 transition-colors duration-200 ${isEventsAdminActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`} style={{ fontFamily: "var(--font-space-grotesk), system-ui, sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "1.71em" }}>
                  Live Events
                </span>
              </Link>
              {isSuperAdmin && (
                <Link
                  href="/admin/account-recovery"
                  onClick={handleLinkClick}
                  className="flex items-center px-[18px] relative group"
                  style={{
                    height: "40px",
                    backgroundColor: isAccountRecoveryActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                    backdropFilter: isAccountRecoveryActive ? "blur(23px)" : "none",
                    transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                  }}>
                  <motion.div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: isAccountRecoveryActive ? "60%" : 0, opacity: isAccountRecoveryActive ? 1 : 0 }}
                    style={{ background: "#A2FE00" }}
                  />
                  <span className={`relative z-10 text-sm font-medium ${isAccountRecoveryActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}>
                    Account Recovery
                  </span>
                </Link>
              )}
              <Link
                href="/course/manage"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isCourseAdminActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isCourseAdminActive ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: isCourseAdminActive ? "60%" : 0,
                    opacity: isCourseAdminActive ? 1 : 0,
                  }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{
                    background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                    boxShadow: isCourseAdminActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
                  }}
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{
                    background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
                  }}
                />
                <span
                  className={`relative z-10 transition-colors duration-200 ${isCourseAdminActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.71em",
                  }}>
                  Courses
                </span>
              </Link>
              <Link
                href="/admin/real-estate"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isRealEstateAdminActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isRealEstateAdminActive ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: isRealEstateAdminActive ? "60%" : 0,
                    opacity: isRealEstateAdminActive ? 1 : 0,
                  }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{
                    background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                    boxShadow: isRealEstateAdminActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
                  }}
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{
                    background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
                  }}
                />
                <span
                  className={`relative z-10 transition-colors duration-200 ${isRealEstateAdminActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.71em",
                  }}>
                  Properties
                </span>
              </Link>
              <Link
                href="/admin/network"
                onClick={handleLinkClick}
                className="flex items-center px-[18px] relative group"
                style={{
                  height: "40px",
                  backgroundColor: isNetworkAdminActive ? "rgba(255, 255, 255, 0.08)" : "transparent",
                  backdropFilter: isNetworkAdminActive ? "blur(23px)" : "none",
                  transition: "all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}>
                <motion.div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] rounded-full"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{
                    height: isNetworkAdminActive ? "60%" : 0,
                    opacity: isNetworkAdminActive ? 1 : 0,
                  }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                  style={{
                    background: "linear-gradient(180deg, rgba(162, 254, 0, 0.8) 0%, rgba(119, 188, 2, 1) 100%)",
                    boxShadow: isNetworkAdminActive ? "0 0 8px rgba(162, 254, 0, 0.4)" : "none",
                  }}
                />
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{
                    background: "linear-gradient(90deg, rgba(162, 254, 0, 0.05) 0%, transparent 100%)",
                  }}
                />
                <span
                  className={`relative z-10 transition-colors duration-200 ${isNetworkAdminActive ? "text-[#F3F4F6]" : "text-[#595959] group-hover:text-[#9CA3AF]"}`}
                  style={{
                    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
                    fontWeight: 500,
                    fontSize: "14px",
                    lineHeight: "1.71em",
                  }}>
                  KOLs & Partners
                </span>
              </Link>
            </>
          )}

        </div>
      </div>
    </aside>
  );
}
