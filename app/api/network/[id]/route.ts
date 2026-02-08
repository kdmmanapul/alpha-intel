import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { KolPartner, KolPartnerFormData } from '@/lib/types/kol-partner';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  const { data, error } = await supabase
    .from('kol_partners')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'KOL/Partner not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as KolPartner);
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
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

  if (roleData?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const body: Partial<KolPartnerFormData> = await request.json();

  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.name !== undefined) updateData.name = body.name;
  if (body.type !== undefined) updateData.type = body.type;
  if (body.bio !== undefined) updateData.bio = body.bio || null;
  if (body.image_url !== undefined) updateData.image_url = body.image_url || null;
  if (body.x_url !== undefined) updateData.x_url = body.x_url || null;
  if (body.tiktok_url !== undefined) updateData.tiktok_url = body.tiktok_url || null;
  if (body.instagram_url !== undefined) updateData.instagram_url = body.instagram_url || null;
  if (body.facebook_url !== undefined) updateData.facebook_url = body.facebook_url || null;
  if (body.telegram_url !== undefined) updateData.telegram_url = body.telegram_url || null;
  if (body.youtube_url !== undefined) updateData.youtube_url = body.youtube_url || null;
  if (body.discord_url !== undefined) updateData.discord_url = body.discord_url || null;
  if (body.website_url !== undefined) updateData.website_url = body.website_url || null;
  if (body.follower_count !== undefined) updateData.follower_count = body.follower_count ?? null;
  if (body.is_featured !== undefined) updateData.is_featured = body.is_featured;
  if (body.status !== undefined) updateData.status = body.status;
  if (body.display_order !== undefined) updateData.display_order = body.display_order;

  const { data, error } = await supabase
    .from('kol_partners')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'KOL/Partner not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as KolPartner);
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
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

  if (roleData?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const { error } = await supabase.from('kol_partners').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
