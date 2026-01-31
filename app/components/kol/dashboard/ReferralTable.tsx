"use client";

import { format, parseISO } from "date-fns";
import type { Referral } from "@/lib/types/kol";

interface ReferralTableProps {
  referrals: Referral[];
  onAddReferral?: () => void;
  onDeleteReferral?: (referral: Referral) => void;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const maskedLocal = local.length > 3
    ? `${local.slice(0, 3)}${"*".repeat(Math.min(local.length - 3, 5))}`
    : local;
  return `${maskedLocal}@${domain}`;
}

export default function ReferralTable({
  referrals,
  onAddReferral,
  onDeleteReferral,
}: ReferralTableProps) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/5">
        <h3 className="text-xs sm:text-sm font-medium text-gray-400 font-space-grotesk uppercase tracking-wider">
          Recent Referrals
        </h3>
        {onAddReferral && (
          <button
            onClick={onAddReferral}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium font-space-grotesk text-lime-400 bg-lime-500/10 hover:bg-lime-500/20 transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Referral
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[400px]">
          <thead>
            <tr style={{ background: "rgba(255, 255, 255, 0.02)" }}>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 font-space-grotesk uppercase tracking-wider">
                Email
              </th>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 font-space-grotesk uppercase tracking-wider whitespace-nowrap">
                Signed Up
              </th>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 font-space-grotesk uppercase tracking-wider whitespace-nowrap">
                Code
              </th>
              {onDeleteReferral && (
                <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 font-space-grotesk uppercase tracking-wider">
                  <span className="sr-only sm:not-sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {referrals.length === 0 ? (
              <tr>
                <td colSpan={onDeleteReferral ? 4 : 3} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <svg
                      className="w-10 h-10 text-gray-600 mb-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <p className="text-gray-400 font-space-grotesk text-sm">No referrals yet</p>
                    <p className="text-xs text-gray-500 font-space-grotesk mt-1">
                      Referrals will appear here when users sign up with this KOL&apos;s code
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              referrals.map((referral) => (
                <tr key={referral.id} className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className="text-xs sm:text-sm text-white font-space-grotesk">
                      {referral.user?.email ? maskEmail(referral.user.email) : "Unknown"}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <span className="text-xs sm:text-sm text-gray-400 font-space-grotesk">
                      {format(parseISO(referral.createdAt), "MMM d, yyyy")}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <code className="text-xs text-lime-400 font-mono px-1.5 sm:px-2 py-0.5 rounded bg-lime-500/10">
                      {referral.referralCodeUsed}
                    </code>
                  </td>
                  {onDeleteReferral && (
                    <td className="px-3 sm:px-6 py-3 sm:py-4 text-right">
                      <button
                        onClick={() => onDeleteReferral(referral)}
                        className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                        title="Remove referral"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
