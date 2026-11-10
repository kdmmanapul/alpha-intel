import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Paths the course upload route generates: `{videos|thumbnails}/{ms}-{safe name}`. */
const SAFE_COURSE_UPLOAD_PATH = /^(videos|thumbnails)\/\d+-[A-Za-z0-9._-]+$/;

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

  if (!["admin", "super_admin"].includes(roleData?.role ?? "")) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const { data: expiredUploads, error: fetchError } = await supabase
    .from("pending_uploads")
    .select("id, file_path, bucket")
    .eq("status", "pending")
    .lt("expires_at", new Date().toISOString());

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!expiredUploads || expiredUploads.length === 0) {
    return NextResponse.json({
      success: true,
      message: "No orphaned uploads found",
      cleaned: 0,
    });
  }

  // Only course uploads are tracked here. Never trust the row's bucket/path
  // blindly: a forged row must not be able to make this delete article,
  // property, or partner images.
  const filesByBucket: Record<string, string[]> = {};
  for (const upload of expiredUploads) {
    if (upload.bucket !== "courses" || !SAFE_COURSE_UPLOAD_PATH.test(upload.file_path)) {
      console.warn("[Cleanup] Skipping untrusted pending upload row", upload.id);
      continue;
    }
    if (!filesByBucket[upload.bucket]) {
      filesByBucket[upload.bucket] = [];
    }
    filesByBucket[upload.bucket].push(upload.file_path);
  }

  let totalDeleted = 0;
  const errors: string[] = [];

  for (const [bucket, filePaths] of Object.entries(filesByBucket)) {
    const { error: storageError } = await supabase.storage
      .from(bucket)
      .remove(filePaths);

    if (storageError) {
      errors.push(`Failed to delete from ${bucket}: ${storageError.message}`);
    } else {
      totalDeleted += filePaths.length;
    }
  }

  const uploadIds = expiredUploads.map((u) => u.id);
  const { error: updateError } = await supabase
    .from("pending_uploads")
    .update({ status: "orphaned" })
    .in("id", uploadIds);

  if (updateError) {
    errors.push(`Failed to update status: ${updateError.message}`);
  }

  return NextResponse.json({
    success: errors.length === 0,
    message: errors.length > 0 ? "Cleanup completed with errors" : "Cleanup completed successfully",
    cleaned: totalDeleted,
    errors: errors.length > 0 ? errors : undefined,
  });
}

export async function GET(request: NextRequest) {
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

  const { data: stats, error } = await supabase
    .from("pending_uploads")
    .select("status, file_size")
    .in("status", ["pending", "confirmed", "orphaned"]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const summary = {
    pending: { count: 0, size: 0 },
    confirmed: { count: 0, size: 0 },
    orphaned: { count: 0, size: 0 },
  };

  for (const item of stats || []) {
    const status = item.status as keyof typeof summary;
    summary[status].count++;
    summary[status].size += item.file_size || 0;
  }

  const { count: expiredCount } = await supabase
    .from("pending_uploads")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")
    .lt("expires_at", new Date().toISOString());

  return NextResponse.json({
    ...summary,
    expiredPending: expiredCount || 0,
  });
}
