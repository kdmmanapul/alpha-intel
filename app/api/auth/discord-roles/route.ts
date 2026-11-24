import { NextResponse } from "next/server";
import { syncDiscordRolesForUser } from "@/lib/utils/discordSync";
import { consumeAppRateLimit, getAppRequestContext } from "@/lib/server/appAccess";
import { getVerifiedDiscordUserId } from "@/lib/auth/discordIdentity";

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

  const discordUserId = getVerifiedDiscordUserId(user);

  if (!discordUserId) {
    return NextResponse.json(
      { error: "No Discord account linked" },
      { status: 400 }
    );
  }

  const result = await syncDiscordRolesForUser(user.id, discordUserId);

  if (result === "not_member") {
    return NextResponse.json(
      {
        error:
          "Your Discord account isn't in the Alpha Intel Discord server. Join the server, then press Sync Roles again.",
        code: "not_in_server",
      },
      { status: 409 }
    );
  }

  if (result === "error") {
    return NextResponse.json(
      { error: "Couldn't reach Discord to sync your roles. Please try again in a few minutes." },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
