// Rules and member-facing copy for social Engagement Quests.
//
// App Store guideline 3.2.2 and Meta's promotion rules forbid incentivising
// shares ("share to your Timeline to enter", "tag friends for extra entries").
// We keep platform-verified quests but cap what they pay and word them as
// joining the conversation with us, never as "share/repost to earn".

import type { EngagementKind, SocialPlatform } from "@/lib/types/dailyQuest";

/**
 * The most a social quest may award. Ordinary daily quests pay 5–25 points and
 * rewards cost ~150, so this keeps a social action a small thank-you rather
 * than the main way to earn.
 */
export const SOCIAL_QUEST_MAX_POINTS = 10;

/** Quests subject to the cap: anything verified by Meta, or bound per post. */
export function isSocialEngagementQuest(quest: {
  proof_mode?: string | null;
  quest_type?: string | null;
}): boolean {
  return quest.proof_mode === "social_verified" || quest.quest_type === "engagement";
}

export const SOCIAL_QUEST_POINT_CAP_ERROR =
  `Social engagement quests can award at most ${SOCIAL_QUEST_MAX_POINTS} points ` +
  "(App Store and Meta promotion rules). Lower the points — or, if this quest " +
  "already has submissions, archive it and create a new one.";

/**
 * Why a quest breaks the social point cap, or null when it complies.
 * Archived quests are exempt so legacy over-cap quests can still be retired.
 */
export function socialQuestPointCapError(quest: {
  proof_mode?: string | null;
  quest_type?: string | null;
  points: number;
  status?: string | null;
}): string | null {
  if (quest.status === "archived") return null;
  if (!isSocialEngagementQuest(quest)) return null;
  return quest.points > SOCIAL_QUEST_MAX_POINTS ? SOCIAL_QUEST_POINT_CAP_ERROR : null;
}

const PLATFORM_NAME: Record<SocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
};

/** Button copy on a member's quest card: an invitation to engage, not a trade. */
export function engagementActionLabel(
  kind: EngagementKind | null | undefined,
  platform: SocialPlatform | null | undefined,
): string {
  const where = platform ? ` on ${PLATFORM_NAME[platform]}` : "";
  if (kind === "comment") return `Join the conversation${where}`;
  if (kind === "tagged_repost") return `Mention us${where}`;
  return "Open the post";
}

/** Heading for the member's list of social quests. */
export const ENGAGEMENT_SECTION_LABEL = "Engage with us · verified automatically";
