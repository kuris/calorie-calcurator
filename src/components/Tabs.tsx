'use client';

import { useState } from 'react';
import RecordTab from './RecordTab';
import WeeklyChart from './WeeklyChart';

export default function Tabs() {
  const [activeTab, setActiveTab] = useState<'record' | 'weekly'>('record');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 bg-white border-b border-gray-200 shadow-sm z-10">
        <div className="max-w-4xl mx-auto flex gap-0">
          <button
            onClick={() => setActiveTab('record')}
            className={`flex-1 py-4 px-4 font-semibold text-center transition-colors ${
              activeTab === 'record'
                ? 'border-b-2 border-green-500 text-green-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            📝 기록
          </button>
          <button
            onClick={() => setActiveTab('weekly')}
            className={`flex-1 py-4 px-4 font-semibold text-center transition-colors ${
              activeTab === 'weekly'
                ? 'border-b-2 border-green-500 text-green-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            📊 통계
          </button>
        </div>
      </div>

      <div className="bg-gray-50 min-h-screen">
        {activeTab === 'record' && <RecordTab />}
        {activeTab === 'weekly' && <WeeklyChart />}
      </div>
    </div>
  );
}
