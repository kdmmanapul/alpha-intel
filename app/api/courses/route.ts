import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Course, CourseFormData } from "@/lib/types/course";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const level = searchParams.get("level");
  const limit = searchParams.get("limit");
  const search = searchParams.get("search");

  let query = supabase.from("courses").select("*");

  if (status && status !== "all") {
    query = query.eq("status", status);
  } else if (!status) {
    query = query.eq("status", "published");
  }

  if (category && category !== "all") {
    query = query.ilike("category", `%${category}%`);
  }

  if (level && level !== "all") {
    query = query.eq("level", level);
  }

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
  }

  query = query.order("created_at", { ascending: false });

  if (limit) {
    query = query.limit(parseInt(limit, 10));
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Course[]);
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

  const body: CourseFormData = await request.json();

  const { data, error } = await supabase
    .from("courses")
    .insert({
      title: body.title,
      description: body.description,
      duration: body.duration || null,
      instructor: body.instructor,
      instructor_bio: body.instructor_bio || null,
      instructor_image: body.instructor_image || null,
      category: body.category,
      thumbnail_url: body.thumbnail_url || null,
      thumbnail_path: body.thumbnail_path || null,
      level: body.level,
      content: body.content || null,
      video_url: body.video_url || null,
      video_path: body.video_path || null,
      tags: body.tags || [],
      author_id: user.id,
      author_name: user.user_metadata?.name || user.email,
      status: body.status || "draft",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const filePaths = [body.video_path, body.thumbnail_path].filter(Boolean);
  if (filePaths.length > 0) {
    await supabase
      .from("pending_uploads")
      .update({
        status: "confirmed",
        course_id: data.id,
        confirmed_at: new Date().toISOString(),
      })
      .in("file_path", filePaths);
  }

  return NextResponse.json(data as Course, { status: 201 });
}
