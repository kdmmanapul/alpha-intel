import { NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";

export async function GET() {
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });

  const rows: Array<{ token: string; caller: string }> = [];
  const pageSize = 1000;
  for (let offset = 0; offset < 20_000; offset += pageSize) {
    const { data, error } = await supabase
      .from("trades")
      .select("token, caller")
      .eq("user_id", user.id)
      .range(offset, offset + pageSize - 1);
    if (error) return NextResponse.json({ error: "Unable to load trade metadata" }, { status: 500 });
    rows.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }

  const uniqueTokens = [...new Set(rows.map((row) => row.token))].filter(Boolean).sort();
  const uniqueCallers = [...new Set(rows.map((row) => row.caller))].filter(Boolean).sort();

  return NextResponse.json({
    uniqueTokens,
    uniqueCallers,
  });
}
