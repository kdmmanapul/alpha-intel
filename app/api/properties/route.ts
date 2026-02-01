import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Property, PropertyFormData } from '@/lib/types/property';
import { generateSlug } from '@/lib/types/property';

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const propertyType = searchParams.get('property_type');
  const priceType = searchParams.get('price_type');
  const minPrice = searchParams.get('min_price');
  const maxPrice = searchParams.get('max_price');
  const bedrooms = searchParams.get('bedrooms');
  const city = searchParams.get('city');
  const featured = searchParams.get('featured');
  const limit = searchParams.get('limit');
  const search = searchParams.get('search');
  const excludeId = searchParams.get('exclude');
  const withAgent = searchParams.get('with_agent');

  // Include agent relation if requested
  const selectQuery = withAgent === 'true' ? '*, agent:agents(*)' : '*';
  let query = supabase.from('properties').select(selectQuery);

  if (status && status !== 'all') {
    query = query.eq('status', status);
  } else if (!status) {
    query = query.eq('status', 'published');
  }

  if (propertyType && propertyType !== 'all') {
    query = query.eq('property_type', propertyType);
  }

  if (priceType && priceType !== 'all') {
    query = query.eq('price_type', priceType);
  }

  if (minPrice) {
    query = query.gte('price', parseInt(minPrice, 10));
  }

  if (maxPrice && maxPrice !== 'Infinity') {
    query = query.lte('price', parseInt(maxPrice, 10));
  }

  if (bedrooms && bedrooms !== 'all') {
    const bedroomCount = parseInt(bedrooms, 10);
    if (bedroomCount >= 5) {
      query = query.gte('bedrooms', 5);
    } else {
      query = query.eq('bedrooms', bedroomCount);
    }
  }

  if (city && city !== 'all') {
    query = query.ilike('city', `%${city}%`);
  }

  if (featured === 'true') {
    query = query.eq('is_featured', true);
  }

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,address.ilike.%${search}%,city.ilike.%${search}%`);
  }

  if (excludeId) {
    query = query.neq('id', excludeId);
  }

  query = query.order('created_at', { ascending: false });

  if (limit) {
    query = query.limit(parseInt(limit, 10));
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as unknown as Property[]);
}

export async function POST(request: NextRequest) {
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

  const body: PropertyFormData = await request.json();

  const slug = generateSlug(body.title);

  const { data, error } = await supabase
    .from('properties')
    .insert({
      title: body.title,
      slug,
      description: body.description,
      property_type: body.property_type,
      status: body.status || 'draft',
      is_featured: body.is_featured || false,
      price: body.price,
      price_type: body.price_type,
      address: body.address,
      city: body.city,
      bedrooms: body.bedrooms || 0,
      bathrooms: body.bathrooms || 0,
      floor_area: body.floor_area || 0,
      lot_area: body.lot_area || 0,
      amenities: body.amenities || [],
      images: body.images || [],
      virtual_tour_url: body.virtual_tour_url || null,
      agent_id: body.agent_id || null,
      views: 0,
    })
    .select('*, agent:agents(*)')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data as unknown as Property, { status: 201 });
}
