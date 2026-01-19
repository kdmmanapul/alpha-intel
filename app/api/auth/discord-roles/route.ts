import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID!;

export async function GET() {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.provider_token) {
    return NextResponse.json({ error: "No Discord token available" }, { status: 401 });
  }

  const response = await fetch(
    `https://discord.com/api/v10/users/@me/guilds/${DISCORD_GUILD_ID}/member`,
    {
      headers: {
        Authorization: `Bearer ${session.provider_token}`,
      },
    }
  );

  if (!response.ok) {
    const error = await response.text();
    return NextResponse.json(
      { error: "Failed to fetch Discord roles", details: error },
      { status: response.status }
    );
  }

  const memberData = await response.json();

  return NextResponse.json({
    roles: memberData.roles,
    nick: memberData.nick,
    user: memberData.user,
  });
}
