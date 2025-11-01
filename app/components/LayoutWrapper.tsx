'use client';

import { useState } from "react";
import AnnouncementHeader from "./AnnouncementHeader";
import NavigationHeader from "./NavigationHeader";
import LeftSideNav from "./LeftSideNav";
import Footer from "./Footer";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <AnnouncementHeader />
      <NavigationHeader onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
      <div className="flex min-h-screen relative">
        {/* Desktop Sidebar - Hidden on mobile */}
        <div className="hidden lg:block">
          <LeftSideNav />
        </div>
        
        {/* Mobile Sidebar Overlay */}
        {isMobileMenuOpen && (
          <>
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="fixed left-0 top-0 bottom-0 z-50 lg:hidden transform transition-transform">
              <LeftSideNav onClose={() => setIsMobileMenuOpen(false)} />
            </div>
          </>
        )}
        
        <main className="flex-1 w-full lg:w-auto">
          {children}
        </main>
      </div>
      <Footer />
    </>
  );
}

