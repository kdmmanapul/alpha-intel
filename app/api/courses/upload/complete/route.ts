import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext } from "@/lib/server/appAccess";

export async function POST(request: NextRequest) {
  const { supabase, user, isAdmin } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const { courseId, filePath, uploadType, fileSize } = await request.json().catch(() => ({}));

  const expectedPrefix = uploadType === "video" ? "videos/" : "thumbnails/";
  if (
    !["video", "thumbnail"].includes(uploadType) ||
    typeof filePath !== "string" ||
    !filePath.startsWith(expectedPrefix) ||
    !/^(videos|thumbnails)\/[a-zA-Z0-9._-]+$/.test(filePath) ||
    (fileSize != null && (!Number.isFinite(fileSize) || fileSize <= 0)) ||
    (courseId != null && typeof courseId !== "string")
  ) {
    return NextResponse.json({ error: "Invalid upload metadata" }, { status: 400 });
  }

  const { data: objects, error: objectError } = await supabase.storage.from("courses").list(
    uploadType === "video" ? "videos" : "thumbnails",
    { search: filePath.split("/").pop(), limit: 1 },
  );
  if (objectError || !objects?.some((object) => `${expectedPrefix}${object.name}` === filePath)) {
    return NextResponse.json({ error: "Uploaded file was not found" }, { status: 400 });
  }

  const { data: publicUrlData } = supabase.storage
    .from("courses")
    .getPublicUrl(filePath);

  const publicUrl = publicUrlData.publicUrl;

  await supabase.from("pending_uploads").upsert(
    {
      user_id: user.id,
      file_path: filePath,
      bucket: "courses",
      upload_type: uploadType,
      file_size: fileSize || null,
      course_id: courseId || null,
      status: courseId ? "confirmed" : "pending",
      confirmed_at: courseId ? new Date().toISOString() : null,
    },
    { onConflict: "file_path" }
  );

  if (courseId) {
    const updateData =
      uploadType === "video"
        ? { video_url: publicUrl, video_path: filePath }
        : { thumbnail_url: publicUrl, thumbnail_path: filePath };

    const { error: updateError } = await supabase
      .from("courses")
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", courseId);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }
  }

  return NextResponse.json({
    url: publicUrl,
    path: filePath,
  });
}
