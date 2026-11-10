import { NextResponse } from "next/server";

import { getQuestRequestContext } from "@/lib/server/dailyQuest";
import { socialPlatformSchema } from "@/lib/validations/socialLink";

interface RouteParams {
  params: Promise<{ platform: string }>;
}

/** Unlink an account. The member keeps everything already earned. */
export async function DELETE(_request: Request, { params }: RouteParams) {
  const { platform: rawPlatform } = await params;
  const { admin, user } = await getQuestRequestContext();
  if (!admin || !user) {
    return NextResponse.json({ error: "Sign in to manage linked accounts" }, { status: 401 });
  }

  const parsed = socialPlatformSchema.safeParse(rawPlatform);
  if (!parsed.success) {
    return NextResponse.json({ error: "Unknown platform" }, { status: 400 });
  }

  const { error } = await admin
    .from("social_links")
    .delete()
    .eq("user_id", user.id)
    .eq("platform", parsed.data);

  if (error) {
    console.error("Failed to unlink a social account:", error);
    return NextResponse.json({ error: "Could not unlink that account" }, { status: 500 });
  }
  return NextResponse.json({ unlinked: parsed.data });
}
