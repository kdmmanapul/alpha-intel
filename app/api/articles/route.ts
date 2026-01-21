import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Article, ArticleFormData } from "@/lib/types/article";

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");
  const limit = searchParams.get("limit");
  const featured = searchParams.get("featured");
  const trending = searchParams.get("trending");

  let query = supabase.from("articles").select("*");

  if (status && status !== "all") {
    query = query.eq("status", status);
  } else if (!status) {
    query = query.eq("status", "published");
  }

  if (category && category !== "all") {
    query = query.ilike("category", `%${category}%`);
  }

  if (featured === "true") {
    query = query.eq("is_featured", true);
  }

  if (trending === "true") {
    query = query.eq("is_trending", true);
  }

  query = query.order("created_at", { ascending: false });

  if (limit) {
    query = query.limit(parseInt(limit, 10));
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Article[]);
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

  const body: ArticleFormData = await request.json();

  const { data, error } = await supabase
    .from("articles")
    .insert({
      title: body.title,
      content: body.content,
      excerpt: body.excerpt || null,
      category: body.category || null,
      image_url: body.image_url || null,
      author_id: user.id,
      author_name: user.user_metadata?.name || user.email,
      status: body.status || "draft",
      is_featured: body.is_featured || false,
      is_trending: body.is_trending || false,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Article, { status: 201 });
}
