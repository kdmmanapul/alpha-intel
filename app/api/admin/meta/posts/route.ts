import { NextRequest, NextResponse } from "next/server";

import { getQuestRequestContext, isQuestAdmin } from "@/lib/server/dailyQuest";
import { getMetaConfig, MetaConfigError } from "@/lib/server/meta/config";
import { fetchRecentPosts } from "@/lib/server/meta/graph";
import { socialPlatformSchema } from "@/lib/validations/socialLink";

/**
 * Recent posts on our own Page or Instagram account, for the Target Post picker.
 *
 * Neither platform lets you look a post up by its permalink, so pasting a URL
 * would mean listing and matching anyway. Picking from the list is both more
 * reliable and harder to get wrong.
 */
export async function GET(request: NextRequest) {
  const { user, role } = await getQuestRequestContext();
  if (!user || !isQuestAdmin(role)) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const parsed = socialPlatformSchema.safeParse(
    request.nextUrl.searchParams.get("platform"),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Choose Facebook or Instagram" },
      { status: 400 },
    );
  }

  try {
    const config = getMetaConfig();
    const posts = await fetchRecentPosts(config, parsed.data);
    return NextResponse.json({ posts });
  } catch (error) {
    if (error instanceof MetaConfigError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("Failed to list Meta posts:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not reach Facebook or Instagram",
      },
      { status: 502 },
    );
  }
}
