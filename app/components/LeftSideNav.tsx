'use client';

import { useState } from 'react';
import Link from 'next/link';

interface NavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

export default function LeftSideNav() {
  const [activeTab, setActiveTab] = useState('home');

  const navItems: NavItem[] = [
    { label: 'Home', href: '/', icon: '🏠' },
    { label: 'Media', href: '/media', icon: '📰' },
    { label: 'Blogs', href: '/blogs', icon: '✍️' },
    { label: 'Analysis', href: '/analysis', icon: '📊' },
    { label: 'Reports', href: '/reports', icon: '📄' },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex-shrink-0">
      <div className="p-4">
        {/* Auth Section */}
        <div className="mb-6 pb-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-col gap-2">
            <Link
              href="/login"
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-center transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-center transition-colors"
            >
              Register
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setActiveTab(item.href)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.href
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {item.icon && <span className="text-xl">{item.icon}</span>}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}

