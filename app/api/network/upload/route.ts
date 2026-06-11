import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { consumeAppRateLimit, getAppRequestContext } from '@/lib/server/appAccess';

export async function POST(request: NextRequest) {
  const { supabase, admin, user, isAdmin } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  if (!admin || !(await consumeAppRateLimit(admin, user.id, 'network_upload_url', 30, 3600))) {
    return NextResponse.json({ error: 'Upload limit reached. Please try again later.' }, { status: 429 });
  }
  const { filename, contentType, fileSize } = await request.json().catch(() => ({}));

  if (typeof filename !== 'string' || filename.length < 1 || filename.length > 255 || typeof contentType !== 'string' || !Number.isFinite(fileSize) || fileSize <= 0) {
    return NextResponse.json({ error: 'Invalid upload metadata' }, { status: 400 });
  }

  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  if (!allowedImageTypes.includes(contentType)) {
    return NextResponse.json(
      { error: 'Invalid image type. Allowed: JPEG, PNG, WebP, GIF' },
      { status: 400 }
    );
  }

  const maxSize = 10 * 1024 * 1024; // 10MB

  if (fileSize > maxSize) {
    return NextResponse.json({ error: 'Image file too large. Max 10MB' }, { status: 400 });
  }

  const timestamp = Date.now();
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
  const filePath = `images/${timestamp}-${sanitizedFilename}`;

  const { data: uploadUrl, error } = await supabase.storage
    .from('kol-partners')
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
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: roleData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .single();

  if (!["admin", "super_admin"].includes(roleData?.role ?? "")) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const { filePath } = await request.json().catch(() => ({}));

  if (typeof filePath !== 'string' || !/^images\/[a-zA-Z0-9._-]+$/.test(filePath)) {
    return NextResponse.json({ error: 'Invalid filePath' }, { status: 400 });
  }

  const { error: storageError } = await supabase.storage.from('kol-partners').remove([filePath]);

  if (storageError) {
    return NextResponse.json({ error: storageError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
