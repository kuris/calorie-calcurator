import { supabase } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);

  const { data, error } = await supabase
    .from('daily_records')
    .select('*, food_items(*)')
    .gte('date', startDate.toISOString().split('T')[0])
    .lte('date', endDate.toISOString().split('T')[0])
    .order('date');

  if (error) {
    console.error('Weekly API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const dailyData = (data || []).map((record: any) => ({
    date: record.date,
    calories: (record.food_items || []).reduce((sum: number, item: any) => sum + item.calories, 0),
    goal: record.calorie_goal,
  }));

  const avgCalories = dailyData.length > 0
    ? Math.round(dailyData.reduce((sum: number, d: any) => sum + d.calories, 0) / dailyData.length)
    : 0;

  const achievedDays = dailyData.filter(
    (d: any) => d.calories >= d.goal * 0.9 && d.calories <= d.goal * 1.1
  ).length;

  return NextResponse.json({
    dailyData,
    avgCalories,
    achievedDays,
    totalDays: dailyData.length,
  });
}
