import { z } from 'zod';

const optionalUrl = z.string().url().optional().or(z.literal(''));

export const kolPartnerSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .max(150, 'Name must be less than 150 characters'),
  type: z.enum(['kol', 'partner']),
  bio: z
    .string()
    .max(2000, 'Bio must be less than 2000 characters')
    .optional()
    .or(z.literal('')),
  image_url: optionalUrl,
  x_url: optionalUrl,
  tiktok_url: optionalUrl,
  instagram_url: optionalUrl,
  facebook_url: optionalUrl,
  telegram_url: optionalUrl,
  youtube_url: optionalUrl,
  discord_url: optionalUrl,
  website_url: optionalUrl,
  follower_count: z
    .number()
    .int()
    .min(0, 'Follower count cannot be negative')
    .optional()
    .nullable(),
  is_featured: z.boolean().default(false),
  status: z.enum(['active', 'inactive']).default('active'),
  display_order: z.number().int().min(0).default(0),
});

export type KolPartnerFormData = z.infer<typeof kolPartnerSchema>;
