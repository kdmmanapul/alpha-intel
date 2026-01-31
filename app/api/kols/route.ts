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

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleData?.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  const search = searchParams.get("search");
  const status = searchParams.get("status");

  const offset = (page - 1) * limit;

  let query = supabase.from("kols").select("*", { count: "exact" });

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  query = query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const kols = (data as KOLRow[]).map(mapRowToKOL);

  const kolsWithCounts = await Promise.all(
    kols.map(async (kol) => {
      const { count: referralCount } = await supabase
        .from("referrals")
        .select("*", { count: "exact", head: true })
        .eq("kol_id", kol.id);

      return {
        ...kol,
        totalReferrals: referralCount || 0,
      };
    })
  );

  return NextResponse.json({
    kols: kolsWithCounts,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleData?.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body: KOLFormData = await request.json();

  const { data: existingKol } = await supabase
    .from("kols")
    .select("id")
    .eq("referral_code", body.referralCode)
    .single();

  if (existingKol) {
    return NextResponse.json(
      { error: "A KOL with this referral code already exists" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("kols")
    .insert({
      name: body.name,
      mexc_referral_link: body.mexcReferralLink || null,
      referral_code: body.referralCode,
      status: body.status,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(mapRowToKOL(data as KOLRow), { status: 201 });
}
