"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { KOL } from "@/lib/types/kol";

interface KOLRowProps {
  kol: KOL & { totalReferrals: number };
  onEdit?: (kol: KOL) => void;
  onDelete?: (kol: KOL) => void;
}

export default function KOLRow({ kol, onEdit, onDelete }: KOLRowProps) {
  const formattedDate = format(parseISO(kol.createdAt), "MMM d, yyyy");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <tr className="border-t border-white/5 hover:bg-white/[0.02] transition-colors">
      <td className="px-3 py-3">
        <Link
          href={`/kol/${kol.id}`}
          className="text-sm text-white font-semibold font-space-grotesk hover:text-lime-400 transition-colors"
        >
          {kol.name}
        </Link>
      </td>

      <td className="px-3 py-3">
        {kol.mexcReferralLink ? (
          <div className="flex items-center gap-1">
            <a
              href={kol.mexcReferralLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 font-space-grotesk hover:text-lime-400 transition-colors max-w-[150px] truncate"
              title={kol.mexcReferralLink}
            >
              {kol.mexcReferralLink}
            </a>
            <button
              onClick={() => copyToClipboard(kol.mexcReferralLink!)}
              className="p-1 text-gray-500 hover:text-lime-400 transition-colors flex-shrink-0"
              title="Copy link"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
            </button>
          </div>
        ) : (
          <span className="text-sm text-gray-500 font-space-grotesk">—</span>
        )}
      </td>

      <td className="px-3 py-3">
        <div className="flex items-center gap-1">
          <span className="text-sm text-gray-300 font-space-grotesk font-mono">
            {kol.referralCode}
          </span>
          <button
            onClick={() => copyToClipboard(kol.referralCode)}
            className="p-1 text-gray-500 hover:text-lime-400 transition-colors flex-shrink-0"
            title="Copy code"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
            </svg>
          </button>
        </div>
      </td>

      <td className="px-3 py-3">
        <span
          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium font-space-grotesk ${
            kol.status === "active"
              ? "bg-lime-500/20 text-lime-400"
              : "bg-orange-500/20 text-orange-400"
          }`}
        >
          {kol.status}
        </span>
      </td>

      <td className="px-3 py-3">
        <span className="text-sm text-gray-300 font-space-grotesk font-semibold">
          {kol.totalReferrals}
        </span>
      </td>

      <td className="px-3 py-3">
        <span className="text-sm text-gray-400 font-space-grotesk whitespace-nowrap">
          {formattedDate}
        </span>
      </td>

      <td className="px-3 py-3">
        <div className="flex items-center gap-2">
          <Link
            href={`/kol/${kol.id}`}
            className="p-1 text-gray-400 hover:text-lime-400 transition-colors"
            title="View Dashboard"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3v18h18" />
              <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" />
            </svg>
          </Link>
          {onEdit && (
            <button
              onClick={() => onEdit(kol)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="Edit"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(kol)}
              className="p-1 text-gray-400 hover:text-red-400 transition-colors"
              title="Delete"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
              </svg>
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}
