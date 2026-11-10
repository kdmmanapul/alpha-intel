import type { Course } from "@/lib/types/course";
import type { createServiceRoleClient } from "@/lib/supabase/server";

type AdminClient = NonNullable<ReturnType<typeof createServiceRoleClient>>;

export async function attachCourseAssetUrls(
  admin: AdminClient,
  course: Course,
  includeVideo: boolean,
) {
  const result: Course = { ...course };

  if (course.thumbnail_path) {
    const { data } = await admin.storage
      .from("courses")
      .createSignedUrl(course.thumbnail_path, 60 * 60);
    result.thumbnail_url = data?.signedUrl ?? null;
  }

  if (includeVideo && course.video_path) {
    const { data } = await admin.storage
      .from("courses")
      .createSignedUrl(course.video_path, 60 * 60);
    result.video_url = data?.signedUrl ?? null;
  } else if (!includeVideo) {
    result.content = null;
    result.video_url = null;
    result.video_path = null;
  }

  return result;
}
