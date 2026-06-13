"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import {
  FiAward,
  FiBookOpen,
  FiFileText,
  FiGift,
  FiHome,
  FiLogOut,
  FiMenu,
  FiSettings,
  FiShield,
  FiTarget,
  FiTrendingUp,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import LoginModalContent from "@/app/components/modal/LoginModal";

const tabs = [
  { href: "/", label: "Home", icon: FiHome },
  { href: "/daily-quests", label: "Quests", icon: FiTarget },
  { href: "/giveaways", label: "Giveaways", icon: FiGift },
  { href: "/trades", label: "Trades", icon: FiTrendingUp },
  { href: "/profile", label: "Profile", icon: FiUser },
];

const secondary = [
  { href: "/demo", label: "Articles", icon: FiFileText },
  { href: "/course", label: "Courses", icon: FiBookOpen },
  { href: "/daily-quests?tab=rewards", label: "Rewards", icon: FiAward },
  { href: "/network", label: "KOLs & Partners", icon: FiUsers },
  { href: "/profile", label: "Account settings", icon: FiSettings },
];

function routeIsActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname === "/demo";
  return pathname.startsWith(href.split("?")[0]);
}

export function NativeAppHeader() {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const { user, loading, isAdmin, isSuperAdmin, signOut } = useAuthContext();
  const { openModal, closeModal } = useModal();

  const openLogin = () => {
    setOpen(false);
    openModal({
      component: <LoginModalContent onClose={closeModal} next="/profile" />,
      maxWidth: "440px",
    });
  };

  const handleSignOut = async () => {
    if (signingOut) return;

    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
      setOpen(false);
      window.location.replace("/");
    } catch {
      setSignOutError("Could not sign out. Check your connection and try again.");
    } finally {
      setSigningOut(false);
    }
  };

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!Capacitor.isNativePlatform()) return () => { document.body.style.overflow = ""; };

    let cancelled = false;
    let listener: Awaited<ReturnType<typeof App.addListener>> | undefined;
    void App.addListener("backButton", ({ canGoBack }) => {
      if (open) setOpen(false);
      else if (canGoBack) window.history.back();
      else void App.minimizeApp();
    }).then((handle) => {
      if (cancelled) void handle.remove();
      else listener = handle;
    });

    return () => {
      cancelled = true;
      document.body.style.overflow = "";
      void listener?.remove();
    };
  }, [open]);

  return (
    <>
      <header className="native-app-header">
        <Link href="/" aria-label="Alpha Intel home" className="relative h-7 w-40">
          <Image src="/images/ai_logo.png" alt="Alpha Intel" fill sizes="160px" className="object-contain object-left" priority />
        </Link>
        <button
          className="native-icon-button"
          onClick={() => {
            setSignOutError(null);
            setOpen(true);
          }}
          aria-label="Open app menu"
        >
          <FiMenu size={22} />
        </button>
      </header>
      {open && (
        <div className="native-menu-layer" role="dialog" aria-modal="true" aria-label="App menu">
          <button className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-label="Dismiss app menu" />
          <section className="native-menu-sheet flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="text-base font-semibold text-white">More</h2>
              <button className="native-icon-button" onClick={() => setOpen(false)} aria-label="Close app menu"><FiX size={21} /></button>
            </div>
            <nav className="min-h-0 flex-1 overflow-y-auto p-3">
              {secondary.map(({ href, label, icon: Icon }) => {
                const requiresAccount = href === "/profile";
                if (requiresAccount && !user) {
                  return (
                    <button key={href} type="button" onClick={openLogin} className="native-menu-link w-full" disabled={loading}>
                      <Icon size={19} /><span>{loading ? "Checking account..." : label}</span>
                    </button>
                  );
                }
                return (
                  <Link key={href} href={href} onClick={() => setOpen(false)} className="native-menu-link">
                    <Icon size={19} /><span>{label}</span>
                  </Link>
                );
              })}
              {isAdmin && (
                <>
                  <p className="px-3 pb-2 pt-5 text-[11px] font-semibold uppercase text-[#6B7280]">Administration</p>
                  <Link href="/admin/daily-quests" onClick={() => setOpen(false)} className="native-menu-link"><FiShield size={19} /><span>Daily Quest admin</span></Link>
                  <Link href="/admin/giveaways" onClick={() => setOpen(false)} className="native-menu-link"><FiShield size={19} /><span>Giveaway admin</span></Link>
                  {isSuperAdmin && <Link href="/admin/account-recovery" onClick={() => setOpen(false)} className="native-menu-link"><FiShield size={19} /><span>Account recovery</span></Link>}
                </>
              )}
            </nav>
            {!loading && !user && (
              <div className="border-t border-white/10 p-3">
                <button type="button" className="native-menu-login" onClick={openLogin}>
                  <FiUser size={19} />
                  <span>Sign in</span>
                </button>
              </div>
            )}
            {user && (
              <div className="border-t border-white/10 p-3">
                {signOutError && (
                  <p className="mb-2 px-3 text-xs leading-5 text-red-300" role="alert">
                    {signOutError}
                  </p>
                )}
                <button
                  type="button"
                  className="native-menu-signout"
                  onClick={() => void handleSignOut()}
                  disabled={signingOut}
                >
                  <FiLogOut size={19} />
                  <span>{signingOut ? "Signing out..." : "Sign out"}</span>
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export function NativeBottomNav() {
  const pathname = usePathname();
  const { user, loading } = useAuthContext();
  const { openModal, closeModal } = useModal();

  const openLogin = () => {
    openModal({
      component: <LoginModalContent onClose={closeModal} next="/profile" />,
      maxWidth: "440px",
    });
  };

  return (
    <nav className="native-bottom-nav" aria-label="App navigation">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = routeIsActive(pathname, href);
        if (href === "/profile" && !user) {
          return (
            <button
              key={href}
              type="button"
              className="native-bottom-link"
              onClick={openLogin}
              disabled={loading}
              aria-label={loading ? "Checking account" : "Sign in to view profile"}
            >
              <Icon size={20} /><span>{label}</span>
            </button>
          );
        }
        return (
          <Link key={href} href={href} className="native-bottom-link" aria-current={active ? "page" : undefined}>
            <Icon size={20} /><span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
