import { NextRequest, NextResponse } from "next/server";
import { getAppRequestContext, parseBoundedInteger, sanitizeFilterTerm } from "@/lib/server/appAccess";
import { attachCourseAssetUrls } from "@/lib/server/courseData";
import type { Course } from "@/lib/types/course";
import { courseSchema } from "@/lib/validations/course";

export async function GET(request: NextRequest) {
  const { admin, isAdmin, hasMemberAccess } = await getAppRequestContext();
  if (!admin)
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });

  const { searchParams } = new URL(request.url);
  const requestedStatus = searchParams.get("status");
  const category = sanitizeFilterTerm(searchParams.get("category"));
  const level = searchParams.get("level");
  const search = sanitizeFilterTerm(searchParams.get("search"));
  const limit = parseBoundedInteger(searchParams.get("limit"), 100, 1, 100);

  let query = admin.from("courses").select("*");
  if (isAdmin && requestedStatus && requestedStatus !== "all") {
    query = query.eq("status", requestedStatus);
  } else if (!isAdmin || !requestedStatus) {
    query = query.eq("status", "published");
  }
  if (category && category !== "all") query = query.ilike("category", `%${category}%`);
  if (level && ["Beginner", "Intermediate", "Advanced"].includes(level)) {
    query = query.eq("level", level);
  }
  if (search) query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error)
    return NextResponse.json({ error: "Unable to load courses" }, { status: 500 });

  const canReadContent = isAdmin || hasMemberAccess;
  const courses = await Promise.all(
    ((data ?? []) as Course[]).map((course) =>
      attachCourseAssetUrls(admin, course, canReadContent),
    ),
  );
  return NextResponse.json(courses);
}

export async function POST(request: NextRequest) {
  const { admin, user, isAdmin } = await getAppRequestContext();
  if (!admin)
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin)
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });

  const parsed = courseSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body = parsed.data;
  const { data, error } = await admin
    .from("courses")
    .insert({
      ...body,
      duration: body.duration || null,
      instructor_bio: body.instructor_bio || null,
      instructor_image: body.instructor_image || null,
      thumbnail_url: body.thumbnail_url || null,
      thumbnail_path: body.thumbnail_path || null,
      content: body.content || null,
      video_url: body.video_url || null,
      video_path: body.video_path || null,
      tags: body.tags || [],
      author_id: user.id,
      author_name: user.user_metadata?.name || user.email,
    })
    .select()
    .single();
  if (error)
    return NextResponse.json({ error: "Unable to create course" }, { status: 500 });

  const filePaths = [body.video_path, body.thumbnail_path].filter(
    (path): path is string => Boolean(path),
  );
  if (filePaths.length) {
    await admin
      .from("pending_uploads")
      .update({
        status: "confirmed",
        course_id: data.id,
        confirmed_at: new Date().toISOString(),
      })
      .eq("user_id", user.id)
      .in("file_path", filePaths);
  }
  return NextResponse.json(data as Course, { status: 201 });
}
