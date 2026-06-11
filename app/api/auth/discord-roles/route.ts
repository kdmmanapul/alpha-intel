import { NextResponse } from "next/server";
import { syncDiscordRolesForUser } from "@/lib/utils/discordSync";
import { consumeAppRateLimit, getAppRequestContext } from "@/lib/server/appAccess";

export async function POST() {
  const { supabase, admin, user } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 500 }
    );
  }

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (!admin || !(await consumeAppRateLimit(admin, user.id, "discord_role_sync", 5, 3600))) {
    return NextResponse.json(
      { error: "Discord roles were recently refreshed. Please try again later." },
      { status: 429, headers: { "Retry-After": "3600" } }
    );
  }

  const discordIdentity = user.identities?.find(
    (i) => i.provider === "discord"
  );
  const discordUserId =
    discordIdentity?.id || user.user_metadata?.provider_id;

  if (!discordUserId) {
    return NextResponse.json(
      { error: "No Discord account linked" },
      { status: 400 }
    );
  }

  const success = await syncDiscordRolesForUser(user.id, discordUserId);

  if (!success) {
    return NextResponse.json(
      { error: "Failed to sync Discord roles. Please try again later." },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
