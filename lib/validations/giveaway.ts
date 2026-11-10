import { z } from "zod";

// URL parsing must never throw during validation — new URL() throws on empty
// or malformed input, so guard it and return a normal validation failure.
function isWebUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
const webUrl = z
  .string()
  .refine(isWebUrl, { message: "Only HTTP and HTTPS URLs are allowed" });
const optionalUrl = z
  .union([z.string(), z.null()])
  .optional()
  .refine((value) => value === "" || value === null || value === undefined || isWebUrl(value), {
    message: "Only HTTP and HTTPS URLs are allowed",
  });

export const giveawayPrizeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Prize title is required").max(120),
  description: z.string().trim().max(500).default(""),
  quantity: z.coerce.number().int().min(1).max(100),
  sort_order: z.coerce.number().int().min(0),
});

export const giveawayTaskSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Task title is required").max(120),
  instructions: z.string().trim().max(1000).default(""),
  action_url: optionalUrl,
  proof_label: z.string().trim().max(120).nullable().optional(),
  requires_review: z.boolean(),
  sort_order: z.coerce.number().int().min(0),
}).refine((task) => !task.requires_review || Boolean(task.proof_label), {
  message: "A proof label is required for reviewed tasks",
  path: ["proof_label"],
});

export const giveawayBonusActionSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(1, "Bonus action title is required").max(120),
    social_platform: z.enum(["facebook", "instagram"]),
    target_post_id: z.string().trim().min(1, "Pick a target post").max(200),
    target_post_url: optionalUrl,
    engagement_kind: z.enum(["comment", "tagged_repost"]),
    sort_order: z.coerce.number().int().min(0),
  })
  // Only Instagram reports caption mentions, so a tagged repost cannot be
  // verified on Facebook. See docs/adr/0003.
  .refine(
    (action) =>
      action.engagement_kind !== "tagged_repost" ||
      action.social_platform === "instagram",
    {
      message: "Tagged reposts can only be verified on Instagram",
      path: ["engagement_kind"],
    },
  );

// App Store guideline 5.3 / Google Play: a public giveaway must show official
// rules. Drafts may be saved without them; publishing requires them.
export const GIVEAWAY_RULES_MIN_LENGTH = 50;
export const GIVEAWAY_RULES_REQUIRED_MESSAGE = `Official rules are required to publish a giveaway (at least ${GIVEAWAY_RULES_MIN_LENGTH} characters). Add them, or save as a draft until they are ready.`;

/** Why these rules cannot be published, or null when they can. */
export function getGiveawayRulesProblem(rules: string | null | undefined): string | null {
  return (rules ?? "").trim().length >= GIVEAWAY_RULES_MIN_LENGTH ? null : GIVEAWAY_RULES_REQUIRED_MESSAGE;
}

export const giveawayFormSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().trim().min(10).max(10000),
  rules: z.string().trim().max(10000).default(""),
  eligibility_copy: z.string().trim().max(2000).default(""),
  claim_instructions: z.string().trim().max(5000).default(""),
  cover_image_url: optionalUrl,
  cover_image_path: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]),
  starts_at: z.string().datetime(),
  ends_at: z.string().datetime(),
  prizes: z.array(giveawayPrizeSchema).min(1, "Add at least one prize").max(20),
  tasks: z.array(giveawayTaskSchema).min(1, "Add at least one task").max(30),
  // Bonus Actions freeze with the tasks at Entry Lock, so every one a giveaway
  // will ever offer has to be listed before the first entry arrives.
  bonus_actions: z.array(giveawayBonusActionSchema).max(20).default([]),
}).refine((data) => new Date(data.ends_at) > new Date(data.starts_at), {
  message: "End date must be after the start date",
  path: ["ends_at"],
}).refine((data) => data.status !== "published" || getGiveawayRulesProblem(data.rules) === null, {
  message: GIVEAWAY_RULES_REQUIRED_MESSAGE,
  path: ["rules"],
});

export const giveawayEntrySchema = z.object({
  submissions: z.array(z.object({
    task_id: z.string().uuid(),
    proof_text: z.string().trim().max(1000).nullable().optional(),
  })).max(30),
});

export const giveawayReviewSchema = z.object({
  submission_id: z.string().uuid(),
  status: z.enum(["accepted", "rejected"]),
  rejection_reason: z.string().trim().max(1000).nullable().optional(),
}).refine((data) => data.status !== "rejected" || Boolean(data.rejection_reason), {
  message: "A rejection reason is required",
  path: ["rejection_reason"],
});

export const giveawayWinnerUpdateSchema = z.object({
  status: z.enum(["selected", "notified", "claimed", "fulfilled", "disqualified", "expired"]),
  status_note: z.string().trim().max(1000).nullable().optional(),
});
