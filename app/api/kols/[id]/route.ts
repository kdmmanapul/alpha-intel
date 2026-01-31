import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { KOLFormData } from "@/lib/types/kol";

interface KOLRow {
  id: string;
  name: string;
  mexc_referral_link: string | null;
  referral_code: string;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

function mapRowToKOL(row: KOLRow) {
  return {
    id: row.id,
    name: row.name,
    mexcReferralLink: row.mexc_referral_link,
    referralCode: row.referral_code,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function checkSuperAdmin(supabase: Awaited<ReturnType<typeof createClient>>) {
  if (!supabase) return { authorized: false, error: "Database not configured" };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authorized: false, error: "Unauthorized", status: 401 };
  }

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleData?.role !== "super_admin") {
    return { authorized: false, error: "Forbidden", status: 403 };
  }

  return { authorized: true, user };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const authCheck = await checkSuperAdmin(supabase);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status || 500 }
    );
  }

  const { data: kol, error: kolError } = await supabase!
    .from("kols")
    .select("*")
    .eq("id", id)
    .single();

  if (kolError || !kol) {
    return NextResponse.json({ error: "KOL not found" }, { status: 404 });
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString();
  const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0).toISOString();

  const [
    { count: totalReferrals },
    { count: referralsThisMonth },
    { count: referralsThisWeek },
    { count: referralsPrevMonth },
  ] = await Promise.all([
    supabase!
      .from("referrals")
      .select("*", { count: "exact", head: true })
      .eq("kol_id", id),
    supabase!
      .from("referrals")
      .select("*", { count: "exact", head: true })
      .eq("kol_id", id)
      .gte("created_at", startOfMonth),
    supabase!
      .from("referrals")
      .select("*", { count: "exact", head: true })
      .eq("kol_id", id)
      .gte("created_at", startOfWeek),
    supabase!
      .from("referrals")
      .select("*", { count: "exact", head: true })
      .eq("kol_id", id)
      .gte("created_at", startOfPrevMonth)
      .lte("created_at", endOfPrevMonth),
  ]);

  const growthRate =
    referralsPrevMonth && referralsPrevMonth > 0
      ? (((referralsThisMonth || 0) - referralsPrevMonth) / referralsPrevMonth) * 100
      : referralsThisMonth && referralsThisMonth > 0
      ? 100
      : 0;

  return NextResponse.json({
    ...mapRowToKOL(kol as KOLRow),
    stats: {
      totalReferrals: totalReferrals || 0,
      referralsThisMonth: referralsThisMonth || 0,
      referralsThisWeek: referralsThisWeek || 0,
      growthRate: Math.round(growthRate * 10) / 10,
    },
  });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const authCheck = await checkSuperAdmin(supabase);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status || 500 }
    );
  }

  const body: KOLFormData = await request.json();

  const { data: existingKol } = await supabase!
    .from("kols")
    .select("id")
    .eq("referral_code", body.referralCode)
    .neq("id", id)
    .single();

  if (existingKol) {
    return NextResponse.json(
      { error: "A KOL with this referral code already exists" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase!
    .from("kols")
    .update({
      name: body.name,
      mexc_referral_link: body.mexcReferralLink || null,
      referral_code: body.referralCode,
      status: body.status,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "KOL not found" }, { status: 404 });
  }

  return NextResponse.json(mapRowToKOL(data as KOLRow));
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const authCheck = await checkSuperAdmin(supabase);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status || 500 }
    );
  }

  const { error } = await supabase!.from("kols").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
