import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { consumeAppRateLimit, getAppRequestContext } from "@/lib/server/appAccess";

export async function GET() {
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

  if (!["admin", "super_admin"].includes(roleData?.role ?? "")) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const { data: pendingUploads, error } = await supabase
    .from("pending_uploads")
    .select(`
      id,
      file_path,
      bucket,
      upload_type,
      file_size,
      course_id,
      status,
      expires_at,
      created_at,
      courses (
        id,
        title
      )
    `)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(pendingUploads || []);
}

export async function POST(request: NextRequest) {
  const { supabase, admin, user, isAdmin } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  if (!admin || !(await consumeAppRateLimit(admin, user.id, "course_upload_url", 30, 3600))) {
    return NextResponse.json({ error: "Upload limit reached. Please try again later." }, { status: 429 });
  }

  const { filename, contentType, fileSize, uploadType } = await request.json().catch(() => ({}));

  if (
    typeof filename !== "string" || filename.length < 1 || filename.length > 255 ||
    typeof contentType !== "string" ||
    !["video", "thumbnail"].includes(uploadType) ||
    !Number.isFinite(fileSize) || fileSize <= 0
  ) {
    return NextResponse.json({ error: "Invalid upload metadata" }, { status: 400 });
  }

  const allowedVideoTypes = ["video/mp4", "video/webm", "video/quicktime"];
  const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

  if (uploadType === "video" && !allowedVideoTypes.includes(contentType)) {
    return NextResponse.json({ error: "Invalid video type. Allowed: mp4, webm, mov" }, { status: 400 });
  }

  if (uploadType === "thumbnail" && !allowedImageTypes.includes(contentType)) {
    return NextResponse.json({ error: "Invalid image type. Allowed: jpeg, png, webp" }, { status: 400 });
  }

  const maxVideoSize = 500 * 1024 * 1024; // 500MB
  const maxThumbnailSize = 10 * 1024 * 1024; // 10MB

  if (uploadType === "video" && fileSize > maxVideoSize) {
    return NextResponse.json({ error: "Video file too large. Max 500MB" }, { status: 400 });
  }

  if (uploadType === "thumbnail" && fileSize > maxThumbnailSize) {
    return NextResponse.json({ error: "Thumbnail file too large. Max 10MB" }, { status: 400 });
  }

  const timestamp = Date.now();
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, "_");
  const folder = uploadType === "video" ? "videos" : "thumbnails";
  const filePath = `${folder}/${timestamp}-${sanitizedFilename}`;

  const { data: uploadUrl, error } = await supabase.storage
    .from("courses")
    .createSignedUploadUrl(filePath);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    signedUrl: uploadUrl.signedUrl,
    token: uploadUrl.token,
    path: uploadUrl.path,
    filePath,
  });
}

export async function DELETE(request: NextRequest) {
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

  const { filePath } = await request.json().catch(() => ({}));

  if (typeof filePath !== "string" || !/^(videos|thumbnails)\/[a-zA-Z0-9._-]+$/.test(filePath)) {
    return NextResponse.json({ error: "Missing filePath" }, { status: 400 });
  }

  const { data: pending } = await supabase
    .from("pending_uploads")
    .select("user_id")
    .eq("file_path", filePath)
    .maybeSingle();
  if (pending && pending.user_id !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error: storageError } = await supabase.storage
    .from("courses")
    .remove([filePath]);

  if (storageError) {
    return NextResponse.json({ error: storageError.message }, { status: 500 });
  }

  await supabase.from("pending_uploads").delete().eq("file_path", filePath);

  return NextResponse.json({ success: true });
}
