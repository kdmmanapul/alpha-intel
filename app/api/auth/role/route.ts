import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ role: null, discordRoles: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ role: null, discordRoles: [] });
  }

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role, discord_roles")
    .eq("user_id", user.id)
    .single();

  return NextResponse.json({
    role: roleData?.role || "user",
    discordRoles: roleData?.discord_roles || [],
  });
}
