'use client';

import { useEffect, useState } from 'react';
import { getStreak } from '@/lib/streak';

export default function Header() {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    setStreak(getStreak());
  }, []);

  return (
    <header className="bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="text-center">
          {streak > 0 && (
            <div className="text-3xl font-bold mb-2">
              🔥 {streak}일 연속 기록!
            </div>
          )}
          <h1 className="text-2xl font-bold">칼로리 계산기</h1>
          <p className="text-green-100 text-sm mt-1">오늘 섭취량을 기록하세요</p>
        </div>
      </div>
    </header>
  );
}
