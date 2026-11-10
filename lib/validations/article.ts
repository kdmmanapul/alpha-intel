import { z } from "zod";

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

export const articleSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().max(200_000),
  excerpt: z.string().trim().max(1000).optional().or(z.literal("")),
  category: z.string().trim().max(100).optional().or(z.literal("")),
  image_url: webUrl.optional().or(z.literal("")),
  status: z.enum(["draft", "published"]),
  is_featured: z.boolean().optional(),
  is_trending: z.boolean().optional(),
});

export const articleUpdateSchema = articleSchema.partial();
