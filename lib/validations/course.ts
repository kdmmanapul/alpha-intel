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

export const courseSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().min(1, "Description is required").max(1000, "Description must be less than 1000 characters"),
  duration: z.string().trim().max(100).optional(),
  instructor: z.string().trim().min(1, "Instructor name is required").max(160),
  instructor_bio: z.string().max(5000).optional(),
  instructor_image: webUrl.optional().or(z.literal('')),
  category: z.string().trim().min(1, "Category is required").max(100),
  thumbnail_url: webUrl.optional().or(z.literal('')),
  thumbnail_path: z.string().trim().max(500).optional(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  content: z.string().max(200_000).optional(),
  video_url: webUrl.optional().or(z.literal('')),
  video_path: z.string().trim().max(500).optional(),
  tags: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  status: z.enum(['draft', 'published']).default('draft'),
});

export type CourseFormData = z.infer<typeof courseSchema>;
export const courseUpdateSchema = courseSchema.partial();
