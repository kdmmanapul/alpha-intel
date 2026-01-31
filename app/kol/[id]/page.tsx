"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import AddKOLModal from "@/app/components/modal/AddKOLModal";
import AddReferralModal from "@/app/components/modal/AddReferralModal";
import DeleteConfirmModal from "@/app/components/modal/DeleteConfirmModal";
import Pagination from "@/app/components/home/Pagination";
import { KOLInfoCard, KOLKPIGrid, ReferralTable } from "@/app/components/kol/dashboard";
import type { KOL, KOLStats, Referral, KOLFormData } from "@/lib/types/kol";
import type { KOLFormInput } from "@/lib/validations/kol";

const REFERRALS_PER_PAGE = 10;

function formInputToKOLData(input: KOLFormInput): KOLFormData {
  return {
    name: input.name,
    mexcReferralLink: input.mexcReferralLink || undefined,
    referralCode: input.referralCode,
    status: input.status,
  };
}

interface KOLWithStats extends KOL {
  stats: KOLStats;
}

export default function KOLDashboardPage() {
  const router = useRouter();
  const params = useParams();
  const kolId = params.id as string;
  const { loading: authLoading, role } = useAuthContext();
  const { openModal, closeModal } = useModal();

  const [kol, setKol] = useState<KOLWithStats | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteConfirmReferral, setDeleteConfirmReferral] = useState<Referral | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isSuperAdmin = role === "super_admin";

  useEffect(() => {
    if (!authLoading && !isSuperAdmin) {
      router.push("/");
    }
  }, [authLoading, isSuperAdmin, router]);

  const fetchKol = useCallback(async () => {
    try {
      const response = await fetch(`/api/kols/${kolId}`);
      if (response.ok) {
        const data = await response.json();
        setKol(data);
      } else {
        router.push("/kol");
      }
    } catch (error) {
      console.error("Failed to fetch KOL:", error);
      router.push("/kol");
    }
  }, [kolId, router]);

  const fetchReferrals = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: REFERRALS_PER_PAGE.toString(),
      });
      const response = await fetch(`/api/kols/${kolId}/referrals?${params}`);
      if (response.ok) {
        const data = await response.json();
        setReferrals(data.referrals);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      }
    } catch (error) {
      console.error("Failed to fetch referrals:", error);
    }
  }, [kolId, currentPage]);

  useEffect(() => {
    if (isSuperAdmin && kolId) {
      setIsLoading(true);
      Promise.all([fetchKol(), fetchReferrals()]).finally(() => {
        setIsLoading(false);
      });
    }
  }, [fetchKol, fetchReferrals, isSuperAdmin, kolId]);

  const pageNumbers = useMemo(() => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 3; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 2; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  }, [currentPage, totalPages]);

  const handleEditKol = useCallback(() => {
    if (!kol) return;
    openModal({
      component: (
        <AddKOLModal
          onClose={closeModal}
          onSubmit={async (data) => {
            const kolData = formInputToKOLData(data);
            const response = await fetch(`/api/kols/${kolId}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(kolData),
            });
            if (!response.ok) {
              const error = await response.json();
              throw new Error(error.error || "Failed to update KOL");
            }
            fetchKol();
            return response.json();
          }}
          initialData={kol}
          isEditing
        />
      ),
      maxWidth: "500px",
    });
  }, [kol, kolId, openModal, closeModal, fetchKol]);

  const handleAddReferral = useCallback(() => {
    if (!kol) return;
    openModal({
      component: (
        <AddReferralModal
          onClose={closeModal}
          kolName={kol.name}
          onSubmit={async (email) => {
            const response = await fetch(`/api/kols/${kolId}/referrals`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email }),
            });
            if (!response.ok) {
              const error = await response.json();
              throw new Error(error.error || "Failed to assign referral");
            }
            fetchReferrals();
            fetchKol();
          }}
        />
      ),
      maxWidth: "440px",
    });
  }, [kol, kolId, openModal, closeModal, fetchReferrals, fetchKol]);

  const handleDeleteReferral = useCallback((referral: Referral) => {
    setDeleteConfirmReferral(referral);
  }, []);

  const confirmDeleteReferral = useCallback(async () => {
    if (deleteConfirmReferral) {
      setIsDeleting(true);
      try {
        const response = await fetch(
          `/api/kols/${kolId}/referrals?referralId=${deleteConfirmReferral.id}`,
          { method: "DELETE" }
        );
        if (response.ok) {
          fetchReferrals();
          fetchKol();
        }
      } catch (error) {
        console.error("Failed to delete referral:", error);
      } finally {
        setIsDeleting(false);
        setDeleteConfirmReferral(null);
      }
    }
  }, [deleteConfirmReferral, kolId, fetchReferrals, fetchKol]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <div className="animate-pulse">
          <div className="h-4 bg-white/5 rounded w-24 mb-4" />
          <div className="h-8 bg-white/5 rounded w-48 mb-2" />
          <div className="h-4 bg-white/5 rounded w-32 mb-6" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-white/5 rounded-xl" />
            ))}
          </div>
          <div className="h-48 bg-white/5 rounded-xl mb-6" />
          <div className="h-64 bg-white/5 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!isSuperAdmin || !kol) {
    return null;
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <div className="px-4 lg:px-6 py-6">
        <Link
          href="/kol"
          className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white font-space-grotesk mb-4 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to KOL List
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white font-space-grotesk">
              {kol.name}
            </h1>
            <span
              className={`inline-flex px-2.5 py-0.5 rounded text-xs font-medium font-space-grotesk capitalize ${
                kol.status === "active"
                  ? "bg-lime-500/20 text-lime-400"
                  : "bg-orange-500/20 text-orange-400"
              }`}
            >
              {kol.status}
            </span>
          </div>

          <button
            onClick={handleEditKol}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-gray-300 border border-white/10 hover:bg-white/5 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit KOL
          </button>
        </div>

        <div className="mb-6">
          <KOLKPIGrid stats={kol.stats} />
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
          <div className="lg:col-span-1">
            <KOLInfoCard kol={kol} />
          </div>
          <div className="lg:col-span-2">
            <ReferralTable
              referrals={referrals}
              onAddReferral={handleAddReferral}
              onDeleteReferral={handleDeleteReferral}
            />
          </div>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-400 font-space-grotesk">
              Showing {referrals.length} of {total} referrals
            </p>
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageNumbers={pageNumbers}
            onPageChange={setCurrentPage}
            keyPrefix="referrals-"
          />
        )}
      </div>

      <DeleteConfirmModal
        isOpen={deleteConfirmReferral !== null}
        onClose={() => setDeleteConfirmReferral(null)}
        onConfirm={confirmDeleteReferral}
        title="Remove Referral?"
        message="Are you sure you want to remove this referral assignment? The user will no longer be associated with this KOL."
        confirmText="Remove"
        isDeleting={isDeleting}
      />
    </div>
  );
}
