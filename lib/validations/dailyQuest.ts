import { z } from "zod";
import { socialQuestPointCapError } from "../constants/socialEngagement";

// new URL() throws on empty/malformed input, so guard it and fail validation
// gracefully instead of throwing an uncaught error out of safeParse.
function isHttpUrl(value: string): boolean {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}
const httpUrl = z
  .string()
  .refine(isHttpUrl, "Only HTTP and HTTPS URLs are allowed");
const optionalUrl = z
  .union([z.string(), z.null()])
  .optional()
  .refine((value) => value === "" || value === null || value === undefined || isHttpUrl(value), {
    message: "Only HTTP and HTTPS URLs are allowed",
  });

export const autoCheckConfigSchema = z.object({
  hosts: z.array(z.string().trim().max(120)).max(20).optional().default([]),
  contains: z.string().trim().max(200).optional().default(""),
  answers: z.array(z.string().trim().max(200)).max(50).optional().default([]),
});

function autoCheckHasRule(config: {
  hosts?: string[];
  contains?: string;
  answers?: string[];
}): boolean {
  return (
    (config.hosts?.filter((h) => h.trim()).length ?? 0) > 0 ||
    Boolean(config.contains?.trim()) ||
    (config.answers?.filter((a) => a.trim()).length ?? 0) > 0
  );
}

export const questFormSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().max(3000).default(""),
    instructions: z.string().trim().max(3000).default(""),
    action_url: optionalUrl,
    points: z.coerce.number().int().min(1).max(100000),
    quest_type: z.enum(["daily", "one_time", "engagement"]),
    eligibility: z.enum(["signed_in", "verified_discord"]),
    proof_mode: z.enum(["instant", "manual_review", "auto_check", "social_verified"]),
    proof_type: z.enum(["text", "url"]).nullable().optional(),
    proof_label: z.string().trim().max(120).nullable().optional(),
    auto_check_config: autoCheckConfigSchema.optional().default({
      hosts: [],
      contains: "",
      answers: [],
    }),
    category: z.string().trim().max(60).default(""),
    icon: z.string().trim().max(16).default(""),
    max_completions: z.coerce
      .number()
      .int()
      .min(1)
      .max(1_000_000)
      .nullable()
      .optional(),
    status: z.enum(["draft", "published", "archived"]),
    starts_at: z.string().datetime().nullable().optional(),
    ends_at: z.string().datetime().nullable().optional(),
    sort_order: z.coerce.number().int().min(0).max(10000),
    social_platform: z.enum(["facebook", "instagram"]).nullable().optional(),
    target_post_id: z.string().trim().max(200).nullable().optional(),
    target_post_url: optionalUrl,
    engagement_kind: z.enum(["comment", "tagged_repost"]).nullable().optional(),
  })
  .superRefine((data, context) => {
    // Rewarding social actions is an App Store 3.2.2 / Meta promotion-rules risk,
    // so social and per-post quests pay a capped thank-you, never a prize.
    const capError = socialQuestPointCapError(data);
    if (capError) {
      context.addIssue({ code: "custom", message: capError, path: ["points"] });
    }
    // Reviewed and auto-checked quests collect a proof from the member. Socially
    // verified ones never do — the platform confirms the action instead.
    if (
      !["instant", "social_verified"].includes(data.proof_mode) &&
      (!data.proof_type || !data.proof_label)
    ) {
      context.addIssue({
        code: "custom",
        message: "Reviewed and auto-checked quests require a proof type and label",
        path: ["proof_label"],
      });
    }
    if (
      data.proof_mode === "auto_check" &&
      !autoCheckHasRule(data.auto_check_config ?? {})
    ) {
      context.addIssue({
        code: "custom",
        message: "Auto-checked quests need at least one rule (allowed host, required text, or accepted answer)",
        path: ["auto_check_config"],
      });
    }
    if (data.proof_mode === "social_verified") {
      if (!data.social_platform || !data.engagement_kind || !data.target_post_id) {
        context.addIssue({
          code: "custom",
          message:
            "Socially verified quests need a platform, an action and a target post",
          path: ["target_post_id"],
        });
      }
      // Only Instagram reports caption mentions, so a tagged repost cannot be
      // verified on Facebook. See docs/adr/0003.
      if (
        data.engagement_kind === "tagged_repost" &&
        data.social_platform !== "instagram"
      ) {
        context.addIssue({
          code: "custom",
          message: "Tagged reposts can only be verified on Instagram",
          path: ["engagement_kind"],
        });
      }
    }
    if (
      data.quest_type === "one_time" &&
      (!data.starts_at ||
        !data.ends_at ||
        new Date(data.ends_at) <= new Date(data.starts_at))
    ) {
      context.addIssue({
        code: "custom",
        message: "One-time quests require a valid start and end date",
        path: ["ends_at"],
      });
    }
  });

export const questSubmissionSchema = z.object({
  proof_text: z.string().trim().max(2000).nullable().optional(),
});
export const questReviewSchema = z
  .object({
    submission_id: z.string().uuid(),
    status: z.enum(["accepted", "rejected"]),
    rejection_reason: z.string().trim().max(1000).nullable().optional(),
  })
  .refine(
    (data) => data.status !== "rejected" || Boolean(data.rejection_reason),
    { message: "A rejection reason is required", path: ["rejection_reason"] },
  );

export const milestoneSchema = z.object({
  id: z.string().uuid().optional(),
  days: z.coerce.number().int().min(2).max(3650),
  bonus_points: z.coerce.number().int().min(1).max(100000),
  is_active: z.boolean().default(true),
});

export const rewardSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(3000).default(""),
  image_url: optionalUrl,
  point_cost: z.coerce.number().int().min(1).max(10000000),
  stock_quantity: z.coerce.number().int().min(0).nullable().optional(),
  fulfillment_instructions: z.string().trim().max(3000).default(""),
  status: z.enum(["draft", "published", "archived"]),
  sort_order: z.coerce.number().int().min(0).max(10000),
});

export const redemptionRequestSchema = z.object({
  member_note: z.string().trim().max(1000).nullable().optional(),
  request_key: z.string().uuid(),
});
export const redemptionUpdateSchema = z.object({
  status: z.enum(["approved", "fulfilled", "rejected"]),
  admin_note: z.string().trim().max(1000).nullable().optional(),
});
export const pointAdjustmentSchema = z.object({
  user_id: z.string().uuid(),
  amount: z.coerce
    .number()
    .int()
    .min(-10000000)
    .max(10000000)
    .refine((value) => value !== 0),
  reason: z.string().trim().min(3).max(1000),
});
