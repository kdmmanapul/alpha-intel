import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [tokensResult, callersResult] = await Promise.all([
    supabase
      .from("trades")
      .select("token")
      .eq("user_id", user.id)
      .order("token"),
    supabase
      .from("trades")
      .select("caller")
      .eq("user_id", user.id)
      .order("caller"),
  ]);

  if (tokensResult.error) {
    return NextResponse.json({ error: tokensResult.error.message }, { status: 500 });
  }

  if (callersResult.error) {
    return NextResponse.json({ error: callersResult.error.message }, { status: 500 });
  }

  const uniqueTokens = [...new Set(tokensResult.data.map((r) => r.token))].filter(Boolean).sort();
  const uniqueCallers = [...new Set(callersResult.data.map((r) => r.caller))].filter(Boolean).sort();

  return NextResponse.json({
    uniqueTokens,
    uniqueCallers,
  });
}
