"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import { useModal } from "@/app/components/modal/ModalProvider";
import AddKOLModal from "@/app/components/modal/AddKOLModal";
import DeleteConfirmModal from "@/app/components/modal/DeleteConfirmModal";
import Pagination from "@/app/components/home/Pagination";
import { KOLTable } from "@/app/components/kol";
import type { KOL, KOLFormData } from "@/lib/types/kol";
import type { KOLFormInput } from "@/lib/validations/kol";

const KOLS_PER_PAGE = 10;

function formInputToKOLData(input: KOLFormInput): KOLFormData {
  return {
    name: input.name,
    mexcReferralLink: input.mexcReferralLink || undefined,
    referralCode: input.referralCode,
    status: input.status,
  };
}

export default function KOLListPage() {
  const router = useRouter();
  const { loading: authLoading, role } = useAuthContext();
  const { openModal, closeModal } = useModal();

  const [kols, setKols] = useState<(KOL & { totalReferrals: number })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [deleteConfirmKol, setDeleteConfirmKol] = useState<KOL | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isSuperAdmin = role === "super_admin";

  useEffect(() => {
    if (!authLoading && !isSuperAdmin) {
      router.push("/");
    }
  }, [authLoading, isSuperAdmin, router]);

  const fetchKols = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: KOLS_PER_PAGE.toString(),
      });
      if (search) params.set("search", search);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const response = await fetch(`/api/kols?${params}`);
      const data = await response.json();

      if (response.ok) {
        setKols(data.kols);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      }
    } catch (error) {
      console.error("Failed to fetch KOLs:", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, search, statusFilter]);

  useEffect(() => {
    if (isSuperAdmin) {
      fetchKols();
    }
  }, [fetchKols, isSuperAdmin]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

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

  const handleAddKol = useCallback(() => {
    openModal({
      component: (
        <AddKOLModal
          onClose={closeModal}
          onSubmit={async (data) => {
            const kolData = formInputToKOLData(data);
            const response = await fetch("/api/kols", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(kolData),
            });
            if (!response.ok) {
              const error = await response.json();
              throw new Error(error.error || "Failed to create KOL");
            }
            fetchKols();
            return response.json();
          }}
        />
      ),
      maxWidth: "500px",
    });
  }, [openModal, closeModal, fetchKols]);

  const handleEditKol = useCallback(
    (kol: KOL) => {
      openModal({
        component: (
          <AddKOLModal
            onClose={closeModal}
            onSubmit={async (data) => {
              const kolData = formInputToKOLData(data);
              const response = await fetch(`/api/kols/${kol.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(kolData),
              });
              if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || "Failed to update KOL");
              }
              fetchKols();
              return response.json();
            }}
            initialData={kol}
            isEditing
          />
        ),
        maxWidth: "500px",
      });
    },
    [openModal, closeModal, fetchKols]
  );

  const handleDeleteKol = useCallback((kol: KOL) => {
    setDeleteConfirmKol(kol);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (deleteConfirmKol) {
      setIsDeleting(true);
      try {
        const response = await fetch(`/api/kols/${deleteConfirmKol.id}`, {
          method: "DELETE",
        });
        if (response.ok) {
          fetchKols();
        }
      } catch (error) {
        console.error("Failed to delete KOL:", error);
      } finally {
        setIsDeleting(false);
        setDeleteConfirmKol(null);
      }
    }
  }, [deleteConfirmKol, fetchKols]);

  if (authLoading) {
    return (
      <div className="min-h-screen px-4 lg:px-6 py-6">
        <div className="animate-pulse">
          <div className="h-8 bg-white/5 rounded w-48 mb-2" />
          <div className="h-4 bg-white/5 rounded w-64 mb-6" />
          <div className="h-64 bg-white/5 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen pb-24 lg:pb-8">
      <div className="px-4 lg:px-6 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white font-space-grotesk">
              KOL Management
            </h1>
            <p className="text-sm text-gray-400 font-space-grotesk mt-1">
              Manage your Key Opinion Leader partners and track referrals
            </p>
          </div>

          <button
            onClick={handleAddKol}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk text-[#090B09]"
            style={{
              background: "linear-gradient(135deg, #008B01 -20%, #9BF401 100%)",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add KOL
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm text-white font-space-grotesk placeholder:text-gray-500 focus:outline-none"
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            />
          </div>

          <div className="flex gap-2">
            {(["all", "active", "inactive"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium font-space-grotesk capitalize transition-all ${
                  statusFilter === status
                    ? "bg-lime-500/20 text-lime-400 border border-lime-500/40"
                    : "bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-400 font-space-grotesk">
            Showing {kols.length} of {total} KOLs
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-white/10 p-8">
            <div className="flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-2 border-lime-400 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-gray-400 font-space-grotesk">Loading KOLs...</p>
            </div>
          </div>
        ) : (
          <KOLTable
            kols={kols}
            onEdit={handleEditKol}
            onDelete={handleDeleteKol}
          />
        )}

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageNumbers={pageNumbers}
            onPageChange={setCurrentPage}
            keyPrefix="kols-"
          />
        )}
      </div>

      <DeleteConfirmModal
        isOpen={deleteConfirmKol !== null}
        onClose={() => setDeleteConfirmKol(null)}
        onConfirm={confirmDelete}
        title="Delete KOL?"
        message={
          deleteConfirmKol
            ? `Are you sure you want to delete "${deleteConfirmKol.name}"? This will also remove all associated referrals. This action cannot be undone.`
            : ""
        }
        confirmText="Delete KOL"
        isDeleting={isDeleting}
      />
    </div>
  );
}
