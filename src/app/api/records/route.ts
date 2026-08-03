import { supabase } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const { date, foodId, quantity } = await request.json();

  const { data: dailyRecord, error: dailyError } = await supabase
    .from('daily_records')
    .upsert({ date, calorie_goal: 2000 }, { onConflict: 'date' })
    .select()
    .single();

  if (dailyError) {
    return NextResponse.json({ error: dailyError.message }, { status: 400 });
  }

  const { data: food, error: foodError } = await supabase
    .from('foods')
    .select('calories_per_unit')
    .eq('id', foodId)
    .single();

  if (foodError) {
    return NextResponse.json({ error: foodError.message }, { status: 400 });
  }

  const calories = Math.round(food.calories_per_unit * quantity);

  const { data: foodItem, error: itemError } = await supabase
    .from('food_items')
    .insert({
      daily_record_id: dailyRecord.id,
      food_id: foodId,
      quantity,
      calories,
    })
    .select('*, food:foods(name, unit)')
    .single();

  if (itemError) {
    return NextResponse.json({ error: itemError.message }, { status: 400 });
  }

  return NextResponse.json(foodItem);
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('daily_records')
    .select('*, food_items(*, food:foods(name, unit))')
    .eq('date', date)
    .single();

  if (error) {
    return NextResponse.json({ date, calorie_goal: 2000, food_items: [] });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get('id');

  const { error } = await supabase.from('food_items').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
