import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

interface ReferralRow {
  id: string;
  kol_id: string;
  user_id: string;
  referral_code_used: string;
  created_at: string;
}

function mapRowToReferral(row: ReferralRow) {
  return {
    id: row.id,
    kolId: row.kol_id,
    userId: row.user_id,
    referralCodeUsed: row.referral_code_used,
    createdAt: row.created_at,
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
  const serviceClient = createServiceRoleClient();
  const { id } = await params;

  const authCheck = await checkSuperAdmin(supabase);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status || 500 }
    );
  }

  if (!serviceClient) {
    return NextResponse.json(
      { error: "Service role not configured" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  const offset = (page - 1) * limit;

  const { data: referrals, error, count } = await supabase!
    .from("referrals")
    .select("*", { count: "exact" })
    .eq("kol_id", id)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const referralsWithUsers = await Promise.all(
    (referrals as ReferralRow[]).map(async (referral) => {
      const { data: userData } = await serviceClient.auth.admin.getUserById(
        referral.user_id
      );

      return {
        ...mapRowToReferral(referral),
        user: userData?.user
          ? {
              email: userData.user.email || "",
              createdAt: userData.user.created_at,
            }
          : null,
      };
    })
  );

  return NextResponse.json({
    referrals: referralsWithUsers,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const serviceClient = createServiceRoleClient();
  const { id: kolId } = await params;

  const authCheck = await checkSuperAdmin(supabase);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status || 500 }
    );
  }

  if (!serviceClient) {
    return NextResponse.json(
      { error: "Service role not configured" },
      { status: 500 }
    );
  }

  const body: { email: string } = await request.json();

  const { data: kol, error: kolError } = await supabase!
    .from("kols")
    .select("referral_code")
    .eq("id", kolId)
    .single();

  if (kolError || !kol) {
    return NextResponse.json({ error: "KOL not found" }, { status: 404 });
  }

  const { data: usersData, error: userError } =
    await serviceClient.auth.admin.listUsers();

  if (userError) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }

  const targetUser = usersData.users.find(
    (u) => u.email?.toLowerCase() === body.email.toLowerCase()
  );

  if (!targetUser) {
    return NextResponse.json(
      { error: "No user found with this email address" },
      { status: 404 }
    );
  }

  const { data: existingReferral } = await supabase!
    .from("referrals")
    .select("id")
    .eq("user_id", targetUser.id)
    .single();

  if (existingReferral) {
    return NextResponse.json(
      { error: "This user is already assigned to a KOL" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase!
    .from("referrals")
    .insert({
      kol_id: kolId,
      user_id: targetUser.id,
      referral_code_used: kol.referral_code,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      ...mapRowToReferral(data as ReferralRow),
      user: {
        email: targetUser.email || "",
        createdAt: targetUser.created_at,
      },
    },
    { status: 201 }
  );
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  await params;

  const authCheck = await checkSuperAdmin(supabase);
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status || 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const referralId = searchParams.get("referralId");

  if (!referralId) {
    return NextResponse.json(
      { error: "Referral ID is required" },
      { status: 400 }
    );
  }

  const { error } = await supabase!
    .from("referrals")
    .delete()
    .eq("id", referralId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
