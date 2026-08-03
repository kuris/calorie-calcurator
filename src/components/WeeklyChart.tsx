'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from 'recharts';

interface ChartData {
  dailyData: Array<{ date: string; calories: number; goal: number }>;
  avgCalories: number;
  achievedDays: number;
  totalDays: number;
}

export default function WeeklyChart() {
  const [data, setData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/weekly')
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-4 text-center text-gray-500">차트 로딩 중...</div>;
  if (!data) return <div className="p-4 text-center text-red-500">데이터 조회 실패</div>;

  const formattedData = data.dailyData.map((d) => ({
    ...d,
    dateLabel: new Date(d.date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
  }));

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 지난 7일 추이</h2>

      {/* 라인 차트 */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <h3 className="font-semibold text-gray-800 mb-4">칼로리 추이</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateLabel" />
            <YAxis />
            <Tooltip
              formatter={(value) => `${value} kcal`}
              contentStyle={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db' }}
            />
            <Legend />
            <ReferenceLine
              y={2000}
              stroke="#999"
              strokeDasharray="5 5"
              label={{ value: '목표: 2000', position: 'right', fill: '#666' }}
            />
            <Line
              type="monotone"
              dataKey="calories"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 5 }}
              activeDot={{ r: 7 }}
              name="섭취량"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 통계 정보 */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
          <div className="text-gray-700 text-sm font-semibold mb-1">평균</div>
          <div className="text-3xl font-bold text-blue-600">{data.avgCalories}</div>
          <div className="text-xs text-gray-600 mt-1">kcal/일</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
          <div className="text-gray-700 text-sm font-semibold mb-1">목표 달성</div>
          <div className="text-3xl font-bold text-green-600">
            {data.achievedDays}/{data.totalDays}
          </div>
          <div className="text-xs text-gray-600 mt-1">일</div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
          <div className="text-gray-700 text-sm font-semibold mb-1">기록일</div>
          <div className="text-3xl font-bold text-orange-600">{data.totalDays}</div>
          <div className="text-xs text-gray-600 mt-1">일</div>
        </div>
      </div>
    </div>
  );
}
