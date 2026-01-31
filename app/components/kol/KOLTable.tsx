"use client";

import type { KOL } from "@/lib/types/kol";
import KOLRow from "./KOLRow";

interface KOLTableProps {
  kols: (KOL & { totalReferrals: number })[];
  onEdit?: (kol: KOL) => void;
  onDelete?: (kol: KOL) => void;
}

const columns = [
  { key: "name", label: "Name" },
  { key: "mexcLink", label: "MEXC Link" },
  { key: "referralCode", label: "Referral Code" },
  { key: "status", label: "Status" },
  { key: "referrals", label: "Referrals" },
  { key: "createdAt", label: "Created" },
  { key: "actions", label: "" },
];

export default function KOLTable({ kols, onEdit, onDelete }: KOLTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[900px]">
        <thead>
          <tr style={{ background: "rgba(255, 255, 255, 0.05)" }}>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-3 py-3 text-left text-xs font-medium text-gray-400 font-space-grotesk uppercase tracking-wider"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {kols.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center">
                <div className="flex flex-col items-center justify-center">
                  <svg
                    className="w-12 h-12 text-gray-600 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <p className="text-gray-400 font-space-grotesk">No KOLs found</p>
                  <p className="text-sm text-gray-500 font-space-grotesk mt-1">
                    Add your first KOL partner to get started
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            kols.map((kol) => (
              <KOLRow
                key={kol.id}
                kol={kol}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
