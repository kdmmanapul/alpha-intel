import { z } from "zod";

export const courseSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().min(1, "Description is required").max(1000, "Description must be less than 1000 characters"),
  duration: z.string().optional(),
  instructor: z.string().min(1, "Instructor name is required"),
  instructor_bio: z.string().optional(),
  instructor_image: z.string().url().optional().or(z.literal('')),
  category: z.string().min(1, "Category is required"),
  thumbnail_url: z.string().url().optional().or(z.literal('')),
  thumbnail_path: z.string().optional(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  content: z.string().optional(),
  video_url: z.string().url().optional().or(z.literal('')),
  video_path: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(['draft', 'published']).default('draft'),
});

export type CourseFormData = z.infer<typeof courseSchema>;
