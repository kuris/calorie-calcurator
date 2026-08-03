'use client';

import { useState, useEffect } from 'react';
import FoodSearch from './FoodSearch';
import BigStat from './BigStat';
import { Food, FoodItem, DailyRecord } from '@/types';
import { incrementStreak, resetStreakIfNeeded } from '@/lib/streak';

export default function RecordTab() {
  const [dailyRecord, setDailyRecord] = useState<DailyRecord | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRecords = async () => {
    const date = new Date().toISOString().split('T')[0];
    try {
      const res = await fetch(`/api/records?date=${date}`);
      const data = await res.json();
      setDailyRecord(data);
    } catch (error) {
      console.error('Fetch error:', error);
    }
  };

  useEffect(() => {
    resetStreakIfNeeded();
    fetchRecords();
  }, []);

  const addFood = async () => {
    if (!selectedFood) return;

    setLoading(true);
    try {
      const date = new Date().toISOString().split('T')[0];
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          foodId: selectedFood.id,
          quantity,
        }),
      });

      const newItem = await res.json();

      setDailyRecord((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          food_items: [...(prev.food_items || []), newItem],
        };
      });

      incrementStreak();

      setSelectedFood(null);
      setQuantity(1);
    } catch (error) {
      console.error('Add error:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFood = async (id: number) => {
    try {
      await fetch(`/api/records?id=${id}`, {
        method: 'DELETE',
      });

      setDailyRecord((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          food_items: (prev.food_items || []).filter((item) => item.id !== id),
        };
      });
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const totalCalories = (dailyRecord?.food_items || []).reduce(
    (sum, item) => sum + item.calories,
    0
  );

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <BigStat calories={totalCalories} goal={dailyRecord?.calorie_goal || 2000} />

      <FoodSearch onFoodSelect={setSelectedFood} />

      {selectedFood && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
          <div className="font-semibold text-gray-800 mb-3">{selectedFood.name}</div>
          <div className="flex gap-3 items-center">
            <div className="flex-1">
              <label className="text-sm text-gray-600">수량</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={quantity}
                onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                className="w-full p-2 border border-gray-300 rounded mt-1"
              />
            </div>
            <div className="flex-1">
              <div className="text-sm text-gray-600">칼로리</div>
              <div className="text-2xl font-bold text-green-600 mt-1">
                {Math.round(selectedFood.calories_per_unit * quantity)}
              </div>
            </div>
          </div>
          <button
            onClick={addFood}
            disabled={loading}
            className="w-full mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-semibold"
          >
            {loading ? '추가 중...' : '추가'}
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="bg-gray-100 px-4 py-3 font-semibold text-gray-800">
          오늘 기록 ({(dailyRecord?.food_items || []).length})
        </div>
        <div className="divide-y">
          {(dailyRecord?.food_items || []).length === 0 ? (
            <div className="p-4 text-center text-gray-500">아직 기록이 없습니다.</div>
          ) : (
            (dailyRecord?.food_items || []).map((item: any) => (
                <div key={item.id} className="p-4 flex justify-between items-center hover:bg-gray-50">
                  <div>
                    <div className="font-semibold text-gray-800">
                      {item.food?.name || `식품 ${item.food_id}`}
                    </div>
                    <div className="text-sm text-gray-600">
                      {item.quantity} {item.food?.unit || '개'} × {Math.round(
                        item.calories / item.quantity
                      )}{' '}
                      = {item.calories} kcal
                    </div>
                  </div>
                  <button
                    onClick={() => removeFood(item.id)}
                    className="px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors text-sm font-semibold"
                  >
                    삭제
                  </button>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
