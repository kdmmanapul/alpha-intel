import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { basicTradeSchema } from "@/lib/validations/basicJournal";
import { mapBasicTradeRow, type BasicTradeRow } from "@/lib/server/basicJournalMapping";

export async function GET() {
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) {
    return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("basic_trades")
    .select("*")
    .eq("user_id", user.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(1000);

  if (error) {
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json({
    entries: (data as BasicTradeRow[]).map(mapBasicTradeRow),
  });
}

export async function POST(request: NextRequest) {
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) {
    return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });
  }

  const parsed = basicTradeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const body = parsed.data;

  let sortOrder = body.sortOrder;
  if (sortOrder === undefined) {
    const { data: last } = await supabase
      .from("basic_trades")
      .select("sort_order")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    sortOrder = (last?.sort_order ?? -1) + 1;
  }

  const { data, error } = await supabase
    .from("basic_trades")
    .insert({
      user_id: user.id,
      label: body.label,
      status: body.status,
      rr: body.rr ?? null,
      notes: body.notes,
      direction: body.direction,
      sort_order: sortOrder,
    })
    .select()
    .single();

  if (error) {
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json(mapBasicTradeRow(data as BasicTradeRow), { status: 201 });
}
