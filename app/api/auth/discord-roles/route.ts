import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { syncDiscordRolesForUser } from "@/lib/utils/discordSync";

export async function POST() {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 500 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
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
