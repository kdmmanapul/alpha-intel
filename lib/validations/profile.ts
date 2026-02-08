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
  telegramAccount: z
    .string()
    .min(1, "Telegram account is required")
    .min(2, "Telegram account must be at least 2 characters"),
  xLink: z
    .string()
    .min(1, "X profile link is required")
    .url("Please enter a valid URL (e.g., https://x.com/yourusername)"),
  facebookLink: z
    .string()
    .min(1, "Facebook profile link is required")
    .url("Please enter a valid URL (e.g., https://facebook.com/yourusername)"),
  instagramLink: z
    .string()
    .url("Please enter a valid URL (e.g., https://instagram.com/yourusername)")
    .optional()
    .or(z.literal("")),
  contactNumber: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional(),
  country: z.string().min(1, "Country is required"),
  whereDidYouSeeAlphaIntel: z.string().min(1, "Please tell us where you saw Alpha Intel"),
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
  telegramAccount: z
    .string()
    .min(2, "Telegram account must be at least 2 characters")
    .optional()
    .or(z.literal("")),
  xLink: z
    .string()
    .url("Please enter a valid URL")
    .optional()
    .or(z.literal("")),
  facebookLink: z
    .string()
    .url("Please enter a valid URL")
    .optional()
    .or(z.literal("")),
  instagramLink: z
    .string()
    .url("Please enter a valid URL")
    .optional()
    .or(z.literal("")),
  contactNumber: z
    .string()
    .transform((val) => (val === "" ? undefined : val))
    .optional(),
  country: z
    .string()
    .optional()
    .or(z.literal("")),
  whereDidYouSeeAlphaIntel: z
    .string()
    .optional()
    .or(z.literal("")),
});

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;
