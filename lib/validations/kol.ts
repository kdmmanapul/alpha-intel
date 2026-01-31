import { z } from "zod";

export const kolSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters"),
  mexcReferralLink: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
  referralCode: z
    .string()
    .min(2, "Referral code must be at least 2 characters")
    .max(50, "Referral code must be less than 50 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Referral code can only contain letters, numbers, hyphens and underscores"
    ),
  status: z.enum(["active", "inactive"]),
});

export type KOLFormInput = z.infer<typeof kolSchema>;

export const referralAssignSchema = z.object({
  email: z.string().email("Must be a valid email address"),
});

export type ReferralAssignInput = z.infer<typeof referralAssignSchema>;
