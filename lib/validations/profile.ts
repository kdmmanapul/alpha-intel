import { z } from "zod";

export const oauthProfileCompletionSchema = z.object({
  discordName: z
    .string()
    .min(1, "Discord name is required")
    .min(2, "Discord name must be at least 2 characters"),
  discordUserId: z
    .string()
    .min(1, "Discord User ID is required")
    .regex(/^\d{17,19}$/, "Please enter a valid Discord User ID (17-19 digit number)"),
  telegramName: z
    .string()
    .min(1, "Telegram name is required")
    .min(2, "Telegram name must be at least 2 characters"),
  xLink: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional()
    .refine(
      (val) => !val || /^https?:\/\/(www\.)?(twitter\.com|x\.com)\/.+/.test(val),
      "Please enter a valid X (Twitter) profile URL"
    ),
  facebookLink: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional()
    .refine(
      (val) => !val || /^https?:\/\/(www\.)?(facebook\.com|fb\.com|instagram\.com|tiktok\.com)\/.+/.test(val),
      "Please enter a valid social media URL"
    ),
  mexcUid: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional(),
});

export type OAuthProfileCompletionFormData = z.infer<typeof oauthProfileCompletionSchema>;

export const profileUpdateSchema = z.object({
  discordName: z
    .string()
    .min(2, "Discord name must be at least 2 characters")
    .optional()
    .or(z.literal("")),
  discordUserId: z
    .string()
    .regex(/^\d{17,19}$/, "Please enter a valid Discord User ID (17-19 digit number)")
    .optional()
    .or(z.literal("")),
  telegramName: z
    .string()
    .min(2, "Telegram name must be at least 2 characters")
    .optional()
    .or(z.literal("")),
  xLink: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional()
    .refine(
      (val) => !val || /^https?:\/\/(www\.)?(twitter\.com|x\.com)\/.+/.test(val),
      "Please enter a valid X (Twitter) profile URL"
    ),
  facebookLink: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional()
    .refine(
      (val) => !val || /^https?:\/\/(www\.)?(facebook\.com|fb\.com|instagram\.com|tiktok\.com)\/.+/.test(val),
      "Please enter a valid social media URL"
    ),
  mexcUid: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional(),
});

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;
