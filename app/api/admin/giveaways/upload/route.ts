import { NextRequest, NextResponse } from "next/server";
import { getGiveawayRequestContext, isGiveawayAdmin } from "@/lib/server/giveawayAuth";

export async function POST(request: NextRequest) {
  const { supabase, role } = await getGiveawayRequestContext();
  if (!supabase || !isGiveawayAdmin(role)) return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  const { filename, contentType, fileSize } = await request.json();
  if (
    !filename ||
    typeof filename !== "string" ||
    !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(contentType) ||
    !Number.isFinite(fileSize) ||
    fileSize <= 0 ||
    fileSize > 10 * 1024 * 1024
  ) {
    return NextResponse.json({ error: "Use a JPEG, PNG, WebP, or GIF up to 10MB" }, { status: 400 });
  }
  const path = `covers/${Date.now()}-${String(filename).replace(/[^a-zA-Z0-9.-]/g, "_")}`;
  const { data, error } = await supabase.storage.from("giveaways").createSignedUploadUrl(path);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const { data: publicUrl } = supabase.storage.from("giveaways").getPublicUrl(path);
  return NextResponse.json({ signedUrl: data.signedUrl, token: data.token, path, publicUrl: publicUrl.publicUrl });
}
