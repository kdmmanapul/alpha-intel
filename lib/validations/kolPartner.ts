import { z } from "zod";

function isWebUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
const optionalHttpUrl = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .refine((value) => !value || isWebUrl(value), {
    message: "URL must use HTTP or HTTPS",
  });

export const kolPartnerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(150),
  type: z.enum(["kol", "partner"]),
  bio: z.string().trim().max(3000).optional(),
  image_url: optionalHttpUrl,
  x_url: optionalHttpUrl,
  tiktok_url: optionalHttpUrl,
  instagram_url: optionalHttpUrl,
  facebook_url: optionalHttpUrl,
  telegram_url: optionalHttpUrl,
  youtube_url: optionalHttpUrl,
  discord_url: optionalHttpUrl,
  website_url: optionalHttpUrl,
  follower_count: z.number().int().min(0).max(10_000_000_000).optional(),
  is_featured: z.boolean().optional(),
  status: z.enum(["active", "inactive"]).optional(),
  display_order: z.number().int().min(0).max(100_000).optional(),
});

export const kolPartnerUpdateSchema = kolPartnerSchema.partial();
