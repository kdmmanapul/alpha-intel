import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Agent, AgentFormData } from '@/lib/types/property';
import { getAppRequestContext } from '@/lib/server/appAccess';
import { agentUpdateSchema } from '@/lib/validations/property';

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
    .from('agents')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Agent);
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { supabase, isAdmin } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const parsed = agentUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body: Partial<AgentFormData> = parsed.data;

  const { data, error } = await supabase
    .from('agents')
    .update({
      ...body,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as Agent);
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const { supabase, isAdmin } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
  }

  // Check if agent has assigned properties
  const { count } = await supabase
    .from('properties')
    .select('*', { count: 'exact', head: true })
    .eq('agent_id', id);

  if (count && count > 0) {
    return NextResponse.json(
      { error: 'Cannot delete agent with assigned properties. Reassign properties first.' },
      { status: 400 }
    );
  }

  const { error } = await supabase.from('agents').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
