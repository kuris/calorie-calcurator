'use client';

import { useState } from 'react';
import { Food } from '@/types';

interface FoodSearchProps {
  onFoodSelect: (food: Food) => void;
}

export default function FoodSearch({ onFoodSelect }: FoodSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);

    if (q.length < 1) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/foods?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data || []);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-4">
      <input
        type="text"
        placeholder="음식 검색... (예: 계란, 밥, 라면)"
        value={query}
        onChange={handleSearch}
        className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
      />
      {loading && (
        <div className="mt-2 flex items-center gap-2 text-gray-500">
          <div className="inline-block w-4 h-4 border-2 border-gray-300 border-t-green-500 rounded-full animate-spin"></div>
          검색 중...
        </div>
      )}
      <div className="mt-2 max-h-48 overflow-y-auto">
        {results.map((food) => (
          <button
            key={food.id}
            onClick={() => {
              onFoodSelect(food);
              setQuery('');
              setResults([]);
            }}
            className="w-full text-left p-3 border-b border-gray-200 hover:bg-green-50 transition-colors"
          >
            <div className="font-semibold text-gray-800">{food.name}</div>
            <div className="text-sm text-gray-600">
              {food.calories_per_unit} kcal / {food.unit}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
