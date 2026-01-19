import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

  if (roleData?.role !== "admin") {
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

  const { filename, contentType, fileSize, uploadType } = await request.json();

  if (!filename || !contentType) {
    return NextResponse.json({ error: "Missing filename or contentType" }, { status: 400 });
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

  const { filePath } = await request.json();

  if (!filePath) {
    return NextResponse.json({ error: "Missing filePath" }, { status: 400 });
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
