// Retroactive credit for engagement that happened before a member linked.
//
// A member who comments and only afterwards links their account is anonymous to
// us at the moment they comment. Once the Social Link exists we can look back at
// the posts we care about and credit what they already did, which turns a
// confusing dead end into a pleasant surprise.
//
// Comments only. A tagged repost cannot be found this way — Instagram reports
// those by push, and there is no endpoint that lists media mentioning us.

import type { createServiceRoleClient } from "@/lib/supabase/server";
import type { MetaConfig } from "@/lib/server/meta/config";
import type { SocialEngagementEvent, SocialPlatform } from "@/lib/server/meta/events";
import { fetchPostComments } from "@/lib/server/meta/graph";
import { creditEngagement } from "@/lib/server/socialEngagement";

type AdminClient = NonNullable<ReturnType<typeof createServiceRoleClient>>;

/** Cap the sweep so one link cannot fan out into unbounded Graph API traffic. */
const MAX_POSTS_TO_SWEEP = 10;

export interface BackfillTarget {
  userId: string;
  platform: SocialPlatform;
  externalId: string;
}

/** Every Target Post currently worth credit on this platform, quests and giveaways alike. */
async function collectTargetPosts(
  admin: AdminClient,
  platform: SocialPlatform,
): Promise<string[]> {
  const [quests, bonusActions] = await Promise.all([
    admin
      .from("daily_quests")
      .select("target_post_id")
      .eq("proof_mode", "social_verified")
      .eq("social_platform", platform)
      .eq("engagement_kind", "comment")
      .eq("status", "published"),
    admin
      .from("giveaway_bonus_actions")
      .select("target_post_id")
      .eq("social_platform", platform)
      .eq("engagement_kind", "comment"),
  ]);

  const ids = [
    ...(quests.data ?? []).map((row) => row.target_post_id),
    ...(bonusActions.data ?? []).map((row) => row.target_post_id),
  ].filter((id): id is string => Boolean(id));

  return Array.from(new Set(ids)).slice(0, MAX_POSTS_TO_SWEEP);
}

/**
 * Credit anything this member already did on our current Target Posts.
 * Best-effort: a post we cannot read is skipped rather than failing the link.
 */
export async function backfillAfterLink(
  admin: AdminClient,
  config: MetaConfig,
  target: BackfillTarget,
): Promise<{ postsSwept: number; credited: number }> {
  const postIds = await collectTargetPosts(admin, target.platform);
  let credited = 0;

  for (const postId of postIds) {
    try {
      const comments = await fetchPostComments(config, target.platform, postId);
      const theirs = comments.filter((comment) => comment.authorId === target.externalId);

      for (const comment of theirs) {
        const event: SocialEngagementEvent = {
          platform: target.platform,
          kind: "comment",
          targetPostId: postId,
          actorId: target.externalId,
          actorUsername: comment.authorUsername,
          actorName: comment.authorName,
          text: comment.text,
          sourceId: comment.id,
          needsEnrichment: false,
          mentionMediaId: null,
        };
        // creditEngagement is idempotent, so re-crediting an already-awarded
        // comment is a no-op rather than a double award.
        const outcome = await creditEngagement(admin, event);
        if (outcome.questIdsAwarded.length || outcome.bonusActionIdsTicketed.length) {
          credited += 1;
        }
      }
    } catch (error) {
      console.error(`Backfill skipped post ${postId}:`, error);
    }
  }

  return { postsSwept: postIds.length, credited };
}
