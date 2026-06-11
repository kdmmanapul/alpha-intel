import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Agent, AgentFormData } from '@/lib/types/property';
import { getAppRequestContext, parseBoundedInteger, sanitizeFilterTerm } from '@/lib/server/appAccess';
import { agentSchema } from '@/lib/validations/property';

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const search = sanitizeFilterTerm(searchParams.get('search'), 100);
  const limit = parseBoundedInteger(searchParams.get('limit'), 100, 1, 100);

  let query = supabase.from('agents').select('*');

  if (search) {
    query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  query = query.order('name', { ascending: true });

  query = query.limit(limit);

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Agent[]);
}

export async function POST(request: NextRequest) {
  const { supabase, isAdmin } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const parsed = agentSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body: AgentFormData = parsed.data;

  const { data, error } = await supabase
    .from('agents')
    .insert({
      name: body.name,
      phone: body.phone,
      email: body.email,
      image_url: body.image_url || null,
      bio: body.bio || null,
      facebook_url: body.facebook_url || null,
      twitter_url: body.twitter_url || null,
      instagram_url: body.instagram_url || null,
      telegram_url: body.telegram_url || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Agent, { status: 201 });
}
