import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAppRequestContext } from "@/lib/server/appAccess";
import { attachCourseAssetUrls } from "@/lib/server/courseData";
import type { Course } from "@/lib/types/course";
import { courseUpdateSchema } from "@/lib/validations/course";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success)
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  const { admin, user, isAdmin, hasMemberAccess } = await getAppRequestContext();
  if (!admin)
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!hasMemberAccess)
    return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });

  let query = admin.from("courses").select("*").eq("id", id);
  if (!isAdmin) query = query.eq("status", "published");
  const { data, error } = await query.maybeSingle();
  if (error || !data)
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  return NextResponse.json(
    await attachCourseAssetUrls(admin, data as Course, true),
  );
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user, isAdmin } = await getAppRequestContext();
  if (!admin)
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin)
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const parsed = courseUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body = parsed.data;
  const { data: existingCourse } = await admin
    .from("courses")
    .select("video_path, thumbnail_path")
    .eq("id", id)
    .maybeSingle();
  if (!existingCourse)
    return NextResponse.json({ error: "Course not found" }, { status: 404 });

  const oldFilesToDelete: string[] = [];
  const newFilesToConfirm: string[] = [];
  for (const key of ["video_path", "thumbnail_path"] as const) {
    if (body[key] !== undefined && existingCourse[key] !== body[key]) {
      if (existingCourse[key]) oldFilesToDelete.push(existingCourse[key]);
      if (body[key]) newFilesToConfirm.push(body[key]);
    }
  }

  const { data, error } = await admin
    .from("courses")
    .update({ ...body, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error || !data)
    return NextResponse.json({ error: "Unable to update course" }, { status: 500 });

  if (oldFilesToDelete.length) {
    await admin.storage.from("courses").remove(oldFilesToDelete);
    await admin.from("pending_uploads").delete().in("file_path", oldFilesToDelete);
  }
  if (newFilesToConfirm.length) {
    await admin
      .from("pending_uploads")
      .update({
        status: "confirmed",
        course_id: id,
        confirmed_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .in("file_path", newFilesToConfirm);
  }
  return NextResponse.json(data as Course);
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { admin, user, isAdmin } = await getAppRequestContext();
  if (!admin)
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin)
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const { data: course } = await admin
    .from("courses")
    .select("video_path, thumbnail_path")
    .eq("id", id)
    .maybeSingle();
  if (!course)
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  const paths = [course.video_path, course.thumbnail_path].filter(
    (path): path is string => Boolean(path),
  );
  if (paths.length) {
    await admin.storage.from("courses").remove(paths);
    await admin.from("pending_uploads").delete().in("file_path", paths);
  }
  const { error } = await admin.from("courses").delete().eq("id", id);
  return error
    ? NextResponse.json({ error: "Unable to delete course" }, { status: 500 })
    : NextResponse.json({ success: true });
}
