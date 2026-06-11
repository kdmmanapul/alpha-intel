import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { KolPartner, KolPartnerFormData } from '@/lib/types/kol-partner';
import { getAppRequestContext, parseBoundedInteger } from '@/lib/server/appAccess';
import { kolPartnerSchema } from '@/lib/validations/kolPartner';

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const status = searchParams.get('status');
  const featured = searchParams.get('featured');
  const limit = parseBoundedInteger(searchParams.get('limit'), 100, 1, 100);

  let query = supabase.from('kol_partners').select('*');

  if (type && (type === 'kol' || type === 'partner')) {
    query = query.eq('type', type);
  }

  if (status && (status === 'active' || status === 'inactive')) {
    query = query.eq('status', status);
  }

  if (featured === 'true') {
    query = query.eq('is_featured', true);
  }

  query = query
    .order('is_featured', { ascending: false })
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  query = query.limit(limit);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as KolPartner[]);
}

export async function POST(request: NextRequest) {
  const { supabase, isAdmin } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const parsed = kolPartnerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body: KolPartnerFormData = parsed.data;

  const { data, error } = await supabase
    .from('kol_partners')
    .insert({
      name: body.name,
      type: body.type,
      bio: body.bio || null,
      image_url: body.image_url || null,
      x_url: body.x_url || null,
      tiktok_url: body.tiktok_url || null,
      instagram_url: body.instagram_url || null,
      facebook_url: body.facebook_url || null,
      telegram_url: body.telegram_url || null,
      youtube_url: body.youtube_url || null,
      discord_url: body.discord_url || null,
      website_url: body.website_url || null,
      follower_count: body.follower_count ?? null,
      is_featured: body.is_featured ?? false,
      status: body.status ?? 'active',
      display_order: body.display_order ?? 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as KolPartner, { status: 201 });
}
