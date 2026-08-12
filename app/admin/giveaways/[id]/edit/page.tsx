"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FiArrowLeft, FiShield } from "react-icons/fi";
import { useAuthContext } from "@/app/components/auth/AuthProvider";
import GiveawayForm from "@/app/components/giveaways/GiveawayForm";
import type { GiveawayDetail, GiveawayFormData } from "@/lib/types/giveaway";

export default function EditGiveawayPage() {
  const { id } = useParams<{ id: string }>(); const router = useRouter(); const [giveaway, setGiveaway] = useState<GiveawayDetail | null>(null);
  const { isAdmin, loading: authLoading } = useAuthContext();
  useEffect(() => { if (!isAdmin) return; fetch(`/api/admin/giveaways/${id}`).then((response) => response.ok ? response.json() : null).then(setGiveaway); }, [id, isAdmin]);
  const save = async (data: GiveawayFormData) => { const response = await fetch(`/api/admin/giveaways/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); const body = await response.json(); if (!response.ok) throw new Error(body.error || "Unable to save giveaway"); router.push(`/admin/giveaways/${id}`); };
  if (authLoading) return <div className="min-h-screen animate-pulse bg-[#141614]" />;
  if (!isAdmin) return <main className="flex min-h-screen items-center justify-center bg-[#141614] px-5 text-center text-white"><div><FiShield className="mx-auto mb-4 text-4xl text-[#6B7280]" /><h1 className="text-2xl font-bold">Admin access required</h1><p className="mt-2 text-sm text-[#9CA3AF]">Sign in with an administrator account to manage giveaways.</p></div></main>;
  if (!giveaway) return <div className="min-h-screen bg-[#141614] p-8"><div className="mx-auto h-96 max-w-[1050px] animate-pulse rounded-lg bg-white/5" /></div>;
  return <main className="min-h-screen bg-[#141614] px-5 py-8 lg:px-8"><div className="mx-auto max-w-[1050px]"><Link href={`/admin/giveaways/${id}`} className="mb-5 inline-flex items-center gap-2 text-sm text-[#9CA3AF]"><FiArrowLeft /> Giveaway workspace</Link><h1 className="mb-2 text-3xl font-bold text-white">Edit giveaway</h1><p className="mb-8 text-sm text-[#9CA3AF]">Update public details and operational settings.</p><GiveawayForm initial={giveaway} onSave={save} /></div></main>;
}
