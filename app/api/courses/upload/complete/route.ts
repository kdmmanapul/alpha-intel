import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleData?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const { courseId, filePath, uploadType, fileSize } = await request.json();

  if (!filePath || !uploadType) {
    return NextResponse.json({ error: "Missing filePath or uploadType" }, { status: 400 });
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
