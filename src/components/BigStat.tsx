'use client';

interface BigStatProps {
  calories: number;
  goal: number;
}

export default function BigStat({ calories, goal }: BigStatProps) {
  const remaining = Math.max(0, goal - calories);
  const percentage = Math.min((calories / goal) * 100, 100);
  const isOverGoal = calories > goal;

  return (
    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-8 mb-6 border border-green-200">
      <div className="text-center mb-6">
        <div className="text-6xl font-bold text-green-600">{calories}</div>
        <div className="text-gray-600 text-lg mt-2">kcal</div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-700 mb-2">
          <span className="font-semibold">진도</span>
          <span>{Math.round(percentage)}%</span>
        </div>
        <div className="w-full h-3 bg-gray-300 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isOverGoal
                ? 'bg-gradient-to-r from-orange-400 to-red-500'
                : 'bg-gradient-to-r from-green-400 to-green-600'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg p-3 text-center">
          <div className="text-gray-600 text-sm">목표</div>
          <div className="text-2xl font-bold text-gray-800">{goal}</div>
        </div>
        <div className={`rounded-lg p-3 text-center ${isOverGoal ? 'bg-red-100' : 'bg-green-100'}`}>
          <div className={`text-sm ${isOverGoal ? 'text-red-600' : 'text-green-600'}`}>
            {isOverGoal ? '초과' : '남은 양'}
          </div>
          <div className={`text-2xl font-bold ${isOverGoal ? 'text-red-600' : 'text-green-600'}`}>
            {remaining}
          </div>
        </div>
      </div>
    </div>
  );
}
