import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Property, PropertyFormData } from '@/lib/types/property';
import { generateSlug } from '@/lib/types/property';
import { getAppRequestContext } from '@/lib/server/appAccess';
import { propertyUpdateSchema } from '@/lib/validations/property';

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
    .from('properties')
    .select('*, agent:agents(*)')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Increment views
  await supabase.rpc('increment_property_views', { property_id: id });

  return NextResponse.json(data as unknown as Property);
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

  const parsed = propertyUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const body: Partial<PropertyFormData> = parsed.data;

  const updateData: Record<string, unknown> = {
    ...body,
    updated_at: new Date().toISOString(),
  };

  // Update slug if title changed
  if (body.title) {
    updateData.slug = generateSlug(body.title);
  }

  const { data, error } = await supabase
    .from('properties')
    .update(updateData)
    .eq('id', id)
    .select('*, agent:agents(*)')
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as unknown as Property);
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

  // Get property to find images to delete
  const { data: property } = await supabase
    .from('properties')
    .select('images')
    .eq('id', id)
    .single();

  // Delete images from storage if they exist
  if (property?.images && property.images.length > 0) {
    const imagePaths = property.images
      .map((img: { url: string }) => {
        const match = img.url.match(/\/properties\/(.+)$/);
        return match ? match[1] : null;
      })
      .filter(Boolean);

    if (imagePaths.length > 0) {
      await supabase.storage.from('properties').remove(imagePaths);
    }
  }

  const { error } = await supabase.from('properties').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
