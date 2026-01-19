import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Course, CourseFormData } from "@/lib/types/course";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Course);
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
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

  const body: Partial<CourseFormData> = await request.json();

  const { data: existingCourse } = await supabase
    .from("courses")
    .select("video_path, thumbnail_path")
    .eq("id", id)
    .single();

  const oldFilesToDelete: string[] = [];
  const newFilesToConfirm: string[] = [];

  if (body.video_path !== undefined && existingCourse?.video_path !== body.video_path) {
    if (existingCourse?.video_path) {
      oldFilesToDelete.push(existingCourse.video_path);
    }
    if (body.video_path) {
      newFilesToConfirm.push(body.video_path);
    }
  }

  if (body.thumbnail_path !== undefined && existingCourse?.thumbnail_path !== body.thumbnail_path) {
    if (existingCourse?.thumbnail_path) {
      oldFilesToDelete.push(existingCourse.thumbnail_path);
    }
    if (body.thumbnail_path) {
      newFilesToConfirm.push(body.thumbnail_path);
    }
  }

  const { data, error } = await supabase
    .from("courses")
    .update({
      ...body,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (oldFilesToDelete.length > 0) {
    await supabase.storage.from("courses").remove(oldFilesToDelete);
    await supabase.from("pending_uploads").delete().in("file_path", oldFilesToDelete);
  }

  if (newFilesToConfirm.length > 0) {
    await supabase
      .from("pending_uploads")
      .update({
        status: "confirmed",
        course_id: id,
        confirmed_at: new Date().toISOString(),
      })
      .in("file_path", newFilesToConfirm);
  }

  return NextResponse.json(data as Course);
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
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

  const { data: course } = await supabase
    .from("courses")
    .select("video_path, thumbnail_path")
    .eq("id", id)
    .single();

  if (course?.video_path) {
    await supabase.storage.from("courses").remove([course.video_path]);
  }
  if (course?.thumbnail_path) {
    await supabase.storage.from("courses").remove([course.thumbnail_path]);
  }

  const { error } = await supabase.from("courses").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
