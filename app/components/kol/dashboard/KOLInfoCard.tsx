"use client";

import { useState } from "react";
import type { KOL } from "@/lib/types/kol";

interface KOLInfoCardProps {
  kol: KOL;
}

export default function KOLInfoCard({ kol }: KOLInfoCardProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const referralUrl = typeof window !== "undefined"
    ? `${window.location.origin}/register?ref=${kol.referralCode}`
    : `/register?ref=${kol.referralCode}`;

  const copyToClipboard = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div
      className="rounded-xl p-4 sm:p-6"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <h3 className="text-xs sm:text-sm font-medium text-gray-400 font-space-grotesk uppercase tracking-wider mb-4">
        Referral Information
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-xs text-gray-500 font-space-grotesk mb-1">
            Referral Code
          </label>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-2 sm:px-3 py-2 rounded-lg bg-white/5 text-lime-400 font-mono text-xs sm:text-sm">
              {kol.referralCode}
            </code>
            <button
              onClick={() => copyToClipboard(kol.referralCode, "code")}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              title="Copy code"
            >
              {copiedField === "code" ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-500 font-space-grotesk mb-1">
            Referral URL
          </label>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-2 sm:px-3 py-2 rounded-lg bg-white/5 text-gray-300 font-mono text-xs sm:text-sm truncate">
              {referralUrl}
            </code>
            <button
              onClick={() => copyToClipboard(referralUrl, "url")}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors flex-shrink-0"
              title="Copy URL"
            >
              {copiedField === "url" ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {kol.mexcReferralLink && (
          <div>
            <label className="block text-xs text-gray-500 font-space-grotesk mb-1">
              MEXC Referral Link
            </label>
            <div className="flex items-center gap-2">
              <a
                href={kol.mexcReferralLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-3 py-2 rounded-lg bg-white/5 text-blue-400 font-mono text-sm truncate hover:text-blue-300 transition-colors"
              >
                {kol.mexcReferralLink}
              </a>
              <button
                onClick={() => copyToClipboard(kol.mexcReferralLink!, "mexc")}
                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors flex-shrink-0"
                title="Copy MEXC link"
              >
                {copiedField === "mexc" ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A2FE00" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
