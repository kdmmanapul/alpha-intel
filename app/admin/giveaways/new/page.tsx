"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import GiveawayForm from "@/app/components/giveaways/GiveawayForm";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import type { GiveawayFormData } from "@/lib/types/giveaway";

export default function NewGiveawayPage() {
  const router = useRouter(); const { isAdmin, loading } = useAuthContext();
  const save = async (data: GiveawayFormData) => { const response = await fetch("/api/admin/giveaways", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); const body = await response.json(); if (!response.ok) throw new Error(body.error || "Unable to create giveaway"); router.push(`/admin/giveaways/${body.id}`); };
  if (loading || !isAdmin) return <div className="min-h-screen bg-[#141614]" />;
  return <main className="min-h-screen bg-[#141614] px-5 py-8 lg:px-8"><div className="mx-auto max-w-[1050px]"><Link href="/admin/giveaways" className="mb-5 inline-flex items-center gap-2 text-sm text-[#9CA3AF]"><FiArrowLeft /> Giveaways</Link><h1 className="mb-2 text-3xl font-bold text-white">Create giveaway</h1><p className="mb-8 text-sm text-[#9CA3AF]">Configure the schedule, prize tiers, and required member tasks.</p><GiveawayForm onSave={save} /></div></main>;
}
