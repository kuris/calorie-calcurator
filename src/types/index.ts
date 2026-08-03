export type Food = {
  id: number;
  name: string;
  calories_per_unit: number;
  unit: string;
  category: string;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
};

export type FoodItem = {
  id: number;
  daily_record_id: number;
  food_id: number;
  quantity: number;
  calories: number;
  recorded_at: string;
  created_at?: string;
  food?: {
    name: string;
    unit: string;
  };
};

export type DailyRecord = {
  id: number;
  date: string;
  calorie_goal: number;
  food_items?: FoodItem[];
  created_at?: string;
  updated_at?: string;
};

export type DailyStats = {
  totalCalories: number;
  goalAchievement: number;
  remaining: number;
  streak: number;
  foodItems: FoodItem[];
};

export type WeeklyStats = {
  startDate: string;
  endDate: string;
  dailyData: Array<{
    date: string;
    calories: number;
    goalAchievement: number;
  }>;
  averageCalories: number;
  goalsReached: number;
};
