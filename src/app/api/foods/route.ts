import { supabase } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q') || '';

  let query_builder = supabase
    .from('foods')
    .select('*')
    .limit(10);

  if (query && query.trim()) {
    query_builder = query_builder.ilike('name', `%${query}%`);
  }

  const { data, error } = await query_builder;

  if (error) {
    console.error('Foods API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(data || []);
}
