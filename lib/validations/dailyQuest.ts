import { z } from "zod";

const httpUrl = z
  .string()
  .url("Enter a valid HTTP or HTTPS URL")
  .refine((value) => {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  }, "Only HTTP and HTTPS URLs are allowed");
const optionalUrl = z.union([httpUrl, z.literal(""), z.null()]).optional();

export const questFormSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    description: z.string().trim().max(3000).default(""),
    instructions: z.string().trim().max(3000).default(""),
    action_url: optionalUrl,
    points: z.coerce.number().int().min(1).max(100000),
    quest_type: z.enum(["daily", "one_time"]),
    eligibility: z.enum(["signed_in", "verified_discord"]),
    proof_mode: z.enum(["instant", "manual_review"]),
    proof_type: z.enum(["text", "url"]).nullable().optional(),
    proof_label: z.string().trim().max(120).nullable().optional(),
    status: z.enum(["draft", "published", "archived"]),
    starts_at: z.string().datetime().nullable().optional(),
    ends_at: z.string().datetime().nullable().optional(),
    sort_order: z.coerce.number().int().min(0).max(10000),
  })
  .superRefine((data, context) => {
    if (
      data.proof_mode === "manual_review" &&
      (!data.proof_type || !data.proof_label)
    ) {
      context.addIssue({
        code: "custom",
        message: "Reviewed quests require a proof type and label",
        path: ["proof_label"],
      });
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
