import { NextRequest, NextResponse } from "next/server";

import {
  consumeQuestRateLimit,
  getQuestRequestContext,
} from "@/lib/server/dailyQuest";
import { getMetaConfig, MetaConfigError } from "@/lib/server/meta/config";
import { issueLinkCode } from "@/lib/server/socialLink";
import { startLinkSchema } from "@/lib/validations/socialLink";

/** The member's linked accounts, plus where to go to link the others. */
export async function GET() {
  const { admin, user } = await getQuestRequestContext();
  if (!admin || !user) {
    return NextResponse.json({ error: "Sign in to link an account" }, { status: 401 });
  }

  const { data, error } = await admin
    .from("social_links")
    .select("platform, username, linked_at")
    .eq("user_id", user.id);

  if (error) {
    console.error("Failed to read social links:", error);
    return NextResponse.json({ error: "Could not load your linked accounts" }, { status: 500 });
  }

  let linkPostUrls: Record<string, string | null> = { facebook: null, instagram: null };
  try {
    linkPostUrls = getMetaConfig().linkPostUrls;
  } catch (configError) {
    // Linking is unavailable until the Meta app is configured; the member still
    // gets a valid, empty answer rather than an error page.
    if (!(configError instanceof MetaConfigError)) throw configError;
  }

  return NextResponse.json({ links: data ?? [], linkPostUrls });
}

/** Issue a fresh Link Code for one platform. */
export async function POST(request: NextRequest) {
  const { admin, user } = await getQuestRequestContext();
  if (!admin || !user) {
    return NextResponse.json({ error: "Sign in to link an account" }, { status: 401 });
  }

  try {
    if (!(await consumeQuestRateLimit(admin, user.id, "social_link_code", 10, 60))) {
      return NextResponse.json(
        { error: "Too many attempts. Try again shortly." },
        { status: 429 },
      );
    }
  } catch {
    return NextResponse.json({ error: "Unable to verify request limit" }, { status: 503 });
  }

  const parsed = startLinkSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { platform } = parsed.data;

  try {
    getMetaConfig();
  } catch (error) {
    if (error instanceof MetaConfigError) {
      return NextResponse.json(
        { error: "Account linking is not available yet" },
        { status: 503 },
      );
    }
    throw error;
  }

  const { data: existing } = await admin
    .from("social_links")
    .select("platform")
    .eq("user_id", user.id)
    .eq("platform", platform)
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "That account is already linked" },
      { status: 409 },
    );
  }

  try {
    const issued = await issueLinkCode(admin, user.id, platform);
    return NextResponse.json({
      code: issued.code,
      expires_at: issued.expiresAt,
      link_post_url: getMetaConfig().linkPostUrls[platform],
    });
  } catch (error) {
    console.error("Failed to issue a link code:", error);
    return NextResponse.json(
      { error: "Could not start linking. Try again." },
      { status: 500 },
    );
  }
}
