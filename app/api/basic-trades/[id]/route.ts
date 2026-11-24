import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { basicTradeUpdateSchema } from "@/lib/validations/basicJournal";
import { mapBasicTradeRow, type BasicTradeRow } from "@/lib/server/basicJournalMapping";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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

  const parsed = basicTradeUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const body = parsed.data;

  const updates: Record<string, unknown> = {};
  if (body.label !== undefined) updates.label = body.label;
  if (body.status !== undefined) updates.status = body.status;
  if (body.rr !== undefined) updates.rr = body.rr;
  if (body.notes !== undefined) updates.notes = body.notes;
  if (body.direction !== undefined) updates.direction = body.direction;
  if (body.sortOrder !== undefined) updates.sort_order = body.sortOrder;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("basic_trades")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .maybeSingle();

  if (error) {
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  return NextResponse.json(mapBasicTradeRow(data as BasicTradeRow));
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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

  const { error } = await supabase
    .from("basic_trades")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("[Journal] Database error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
