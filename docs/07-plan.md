# Phase 7: 구현 계획

## 1. 마일스톤 개요

**시간 예산: 8시간 (하루)**

| 마일스톤 | 목표 | 예상 시간 | 끝나면 보이는 것 |
|---------|------|---------|------------------|
| **M1** | 프로젝트 셋업 | 1h | Next.js 개발 서버 실행 |
| **M2** | 기록 기능 (입력/조회/삭제) | 2h | 음식 추가 → 누적 칼로리 표시 |
| **M3** | 일일 통계 (누적, 진행 바, 스트릭) | 1.5h | 오늘 섭취량 + 목표 진도 한눈에 |
| **M4** | 주간 통계 (라인/바 차트) | 1.5h | 7일 그래프 + 통계 정보 |
| **M5** | 디자인 구현 (UI 다듬기, 반응형) | 1h | 시안 2 디자인 구현 완료 |
| **M6** | QA + 최종 다듬기 | 1h | 모바일/데스크톱 테스트, 엣지 케이스 처리 |

**합계: 8시간**

---

## 2. M1: 프로젝트 셋업 (1시간)

### 목표
- Next.js 프로젝트 초기화
- Supabase 연결
- 기본 폴더 구조 생성
- 기본 음식 데이터 60개 준비

### 할 일

#### 1.1 Next.js 프로젝트 생성
```bash
npx create-next-app@latest calorie-calcurator \
  --typescript \
  --tailwind \
  --app \
  --no-eslint
cd calorie-calcurator
```

#### 1.2 필요한 패키지 설치
```bash
npm install @supabase/supabase-js recharts date-fns
npm install -D @types/node @types/react
```

#### 1.3 Supabase 프로젝트 생성
- Supabase 가입 / 로그인
- 새 프로젝트 생성 (`calorie-calcurator`)
- API URL, ANON_KEY 복사

#### 1.4 .env.local 작성
```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyxxxxx...
```

#### 1.5 Supabase 데이터베이스 초기화
- SQL Editor에서 다음 실행:

```sql
-- foods 테이블
CREATE TABLE foods (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(100) NOT NULL UNIQUE,
  calories_per_unit INT NOT NULL,
  unit VARCHAR(20) DEFAULT 'g',
  category VARCHAR(50),
  is_default BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_foods_name ON foods(name);

-- daily_records 테이블
CREATE TABLE daily_records (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  date DATE NOT NULL UNIQUE,
  calorie_goal INT DEFAULT 2000,
  created_at TIMESTAMP DEFAULT NOW()
);

-- food_items 테이블
CREATE TABLE food_items (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  daily_record_id BIGINT NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  food_id BIGINT NOT NULL REFERENCES foods(id),
  quantity DECIMAL(5,2) NOT NULL,
  calories INT NOT NULL,
  recorded_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_food_items_daily_record ON food_items(daily_record_id);
```

#### 1.6 기본 음식 데이터 삽입
- 60~80개 한국 음식 데이터를 foods 테이블에 삽입

**음식 데이터 예시** (SQL로 한 번에 삽입)
```sql
INSERT INTO foods (name, calories_per_unit, unit, category) VALUES
('계란 1개', 70, '개', '반찬'),
('계란말이', 150, '인분', '반찬'),
('밥 1공기', 210, '공기', '밥'),
('소고기덮밥', 850, '인분', '외식'),
('미역국', 50, '대', '국'),
('된장국', 80, '대', '국'),
('콜라', 140, '캔(250ml)', '음료'),
('물', 0, '컵(250ml)', '음료'),
...
```

#### 1.7 기본 폴더 & 파일 생성
```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── api/
│       ├── foods/
│       │   └── route.ts
│       ├── records/
│       │   └── route.ts
│       └── daily/
│           └── route.ts
├── components/
│   ├── Header.tsx
│   ├── Tabs.tsx
│   └── ...
├── lib/
│   ├── supabase.ts
│   └── types.ts
└── types/
    └── index.ts
```

### 검증 방법
```bash
npm run dev
# http://localhost:3000 접속 → "Welcome to Next.js" 표시 확인
# Supabase에서 foods 테이블 데이터 확인 (60개)
```

---

## 3. M2: 기록 기능 (2시간)

### 목표
- 음식 검색 및 추가
- 기록 조회 (오늘 음식 리스트)
- 기록 삭제
- 실시간 누적 칼로리 계산

### 할 일

#### 3.1 API 라우트 구현

**`src/app/api/foods/route.ts`** - 음식 검색
```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q') || '';
  
  const { data, error } = await supabase
    .from('foods')
    .select('*')
    .ilike('name', `%${query}%`)
    .limit(10);
  
  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(data);
}
```

**`src/app/api/records/route.ts`** - 기록 추가/조회
```typescript
// POST: 음식 기록 추가
export async function POST(request: Request) {
  const { date, foodId, quantity } = await request.json();
  
  // 1. 일일 기록 생성 (없으면)
  const { data: dailyRecord } = await supabase
    .from('daily_records')
    .upsert({ date, calorie_goal: 2000 })
    .select()
    .single();
  
  // 2. 음식 조회
  const { data: food } = await supabase
    .from('foods')
    .select('calories_per_unit')
    .eq('id', foodId)
    .single();
  
  // 3. 음식 항목 추가
  const { data: foodItem } = await supabase
    .from('food_items')
    .insert({
      daily_record_id: dailyRecord.id,
      food_id: foodId,
      quantity,
      calories: Math.round(food.calories_per_unit * quantity)
    })
    .select()
    .single();
  
  return Response.json(foodItem);
}

// GET: 오늘 기록 조회
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
  
  const { data } = await supabase
    .from('daily_records')
    .select('*, food_items(*)')
    .eq('date', date)
    .single();
  
  return Response.json(data);
}
```

#### 3.2 React 컴포넌트 구현

**`src/components/FoodSearch.tsx`** - 음식 검색
```typescript
import { useState } from 'react';

export default function FoodSearch({ onFoodSelect }: any) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    
    if (q.length < 1) {
      setResults([]);
      return;
    }
    
    setLoading(true);
    const res = await fetch(`/api/foods?q=${q}`);
    const data = await res.json();
    setResults(data);
    setLoading(false);
  };

  return (
    <div>
      <input
        type="text"
        placeholder="음식 검색..."
        value={query}
        onChange={handleSearch}
        className="w-full p-2 border rounded"
      />
      <div className="mt-2">
        {results.map((food: any) => (
          <div
            key={food.id}
            className="p-2 border-b cursor-pointer hover:bg-gray-100"
            onClick={() => onFoodSelect(food)}
          >
            {food.name} ({food.calories_per_unit}kcal)
          </div>
        ))}
      </div>
    </div>
  );
}
```

**`src/components/RecordTab.tsx`** - 기록 탭
```typescript
import { useState, useEffect } from 'react';
import FoodSearch from './FoodSearch';

export default function RecordTab() {
  const [records, setRecords] = useState<any[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [totalCalories, setTotalCalories] = useState(0);

  const fetchRecords = async () => {
    const date = new Date().toISOString().split('T')[0];
    const res = await fetch(`/api/records?date=${date}`);
    const data = await res.json();
    setRecords(data?.food_items || []);
    const total = data?.food_items?.reduce((sum: number, item: any) => sum + item.calories, 0) || 0;
    setTotalCalories(total);
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const addFood = async () => {
    if (!selectedFood) return;
    
    const date = new Date().toISOString().split('T')[0];
    const res = await fetch('/api/records', {
      method: 'POST',
      body: JSON.stringify({
        date,
        foodId: selectedFood.id,
        quantity
      })
    });
    
    const newItem = await res.json();
    setRecords([...records, newItem]);
    setTotalCalories(totalCalories + newItem.calories);
    setSelectedFood(null);
    setQuantity(1);
  };

  const removeFood = async (id: number) => {
    // M3에서 DELETE 라우트 추가
    setRecords(records.filter(r => r.id !== id));
  };

  return (
    <div className="p-4">
      <div className="text-3xl font-bold text-green-600 mb-4">
        {totalCalories} kcal
      </div>
      
      <FoodSearch onFoodSelect={setSelectedFood} />
      
      {selectedFood && (
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <p>{selectedFood.name}</p>
          <input
            type="number"
            min="0.5"
            step="0.5"
            value={quantity}
            onChange={(e) => setQuantity(parseFloat(e.target.value))}
          />
          <button
            onClick={addFood}
            className="ml-2 px-4 py-2 bg-green-600 text-white rounded"
          >
            추가
          </button>
        </div>
      )}

      <div className="mt-6">
        <h3 className="font-bold mb-2">오늘 기록</h3>
        {records.map((item: any) => (
          <div key={item.id} className="flex justify-between py-1 border-b">
            <span>{item.food_id} - {item.calories}kcal</span>
            <button onClick={() => removeFood(item.id)}>삭제</button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 검증 방법
```
1. 앱 실행 후 "음식 검색..." 입력칸에 "계란" 입력
   → 검색 결과 표시 확인
2. "계란 1개" 클릭 → 수량 입력 → "추가" 버튼 클릭
   → 누적 칼로리 업데이트 확인
3. 리스트에 기록 표시 확인
4. "삭제" 버튼으로 기록 제거 확인
```

---

## 4. M3: 일일 통계 (1.5시간)

### 목표
- 오늘 섭취 칼로리 + 진행 바
- 남은 칼로리 표시
- 스트릭 표시
- localStorage에 스트릭 저장

### 할 일

#### 4.1 `src/components/BigStat.tsx` - 큰 숫자 표시
```typescript
export default function BigStat({ calories, goal }: any) {
  const remaining = Math.max(0, goal - calories);
  const percentage = (calories / goal) * 100;

  return (
    <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg p-8 text-center mb-4">
      <div className="text-5xl font-bold text-green-600">{calories}</div>
      <div className="text-gray-600 mt-2">kcal</div>
      
      <div className="mt-6 bg-gray-300 h-2 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-orange-400"
          style={{ width: `${Math.min(percentage, 100)}%` }}
        ></div>
      </div>
      
      <div className="mt-3 text-sm text-gray-700">
        목표: {goal}kcal | 남은 양: {remaining}kcal
      </div>
    </div>
  );
}
```

#### 4.2 스트릭 로직 (`src/lib/streak.ts`)
```typescript
export function getStreak(): number {
  const stored = localStorage.getItem('streak');
  const lastDate = localStorage.getItem('lastRecordDate');
  const today = new Date().toISOString().split('T')[0];
  
  if (!stored) return 0;
  
  const streak = parseInt(stored);
  const yesterday = new Date(new Date().setDate(new Date().getDate() - 1))
    .toISOString()
    .split('T')[0];
  
  // 어제 기록이 있으면 스트릭 유지, 아니면 리셋
  if (lastDate === yesterday || lastDate === today) {
    return streak;
  }
  
  return 0;
}

export function incrementStreak(): number {
  const today = new Date().toISOString().split('T')[0];
  const lastDate = localStorage.getItem('lastRecordDate');
  
  if (lastDate === today) {
    // 오늘 이미 기록함
    return parseInt(localStorage.getItem('streak') || '0');
  }
  
  const newStreak = getStreak() + 1;
  localStorage.setItem('streak', newStreak.toString());
  localStorage.setItem('lastRecordDate', today);
  return newStreak;
}
```

#### 4.3 `src/components/Header.tsx` - 스트릭 배너
```typescript
import { useEffect, useState } from 'react';
import { getStreak } from '@/lib/streak';

export default function Header() {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    setStreak(getStreak());
  }, []);

  return (
    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 text-center">
      <div className="text-2xl font-bold">🔥 {streak}일 연속 기록!</div>
    </div>
  );
}
```

### 검증 방법
```
1. 음식 추가 후 "오늘의 섭취량" 섹션 확인
   → 큰 숫자, 진행 바, 남은 칼로리 표시 확인
2. 음식 추가할 때마다 진행 바가 업데이트되는지 확인
3. 기록 후 새로고침 → localStorage에서 스트릭 유지 확인
```

---

## 5. M4: 주간 통계 (1.5시간)

### 목표
- 지난 7일 데이터 조회
- 라인 차트 (칼로리 추이)
- 바 차트 (목표 달성도)
- 평균, 달성 날 수 표시

### 할 일

#### 5.1 `src/app/api/weekly/route.ts` - 주간 데이터
```typescript
export async function GET(request: Request) {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  const { data } = await supabase
    .from('daily_records')
    .select('*, food_items(*)')
    .gte('date', startDate.toISOString().split('T')[0])
    .lte('date', endDate.toISOString().split('T')[0])
    .order('date');
  
  // 통계 계산
  const dailyData = data.map((record: any) => ({
    date: record.date,
    calories: record.food_items.reduce((sum: number, item: any) => sum + item.calories, 0),
    goal: record.calorie_goal
  }));
  
  const avgCalories = Math.round(
    dailyData.reduce((sum: number, d: any) => sum + d.calories, 0) / dailyData.length
  );
  
  const achievedDays = dailyData.filter(
    (d: any) => d.calories >= d.goal * 0.9 && d.calories <= d.goal * 1.1
  ).length;
  
  return Response.json({
    dailyData,
    avgCalories,
    achievedDays,
    totalDays: dailyData.length
  });
}
```

#### 5.2 `src/components/WeeklyChart.tsx` - Recharts 그래프
```typescript
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from 'recharts';
import { useEffect, useState } from 'react';

export default function WeeklyChart() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/weekly')
      .then(res => res.json())
      .then(setData);
  }, []);

  if (!data) return <div>로딩 중...</div>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">지난 7일 추이</h2>
      
      <LineChart width={350} height={250} data={data.dailyData}>
        <CartesianGrid />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <ReferenceLine y={2000} stroke="#999" strokeDasharray="5 5" label="목표" />
        <Line type="monotone" dataKey="calories" stroke="#10b981" dot={{ r: 5 }} />
      </LineChart>

      <h3 className="font-bold mt-6">통계</h3>
      <p>평균: {data.avgCalories} kcal</p>
      <p>목표 달성: {data.achievedDays}/{data.totalDays}일</p>
    </div>
  );
}
```

### 검증 방법
```
1. "통계" 탭 클릭
   → 라인 차트 표시 확인 (과거 7일)
   → 목표선이 그어져 있는지 확인
2. 평균 칼로리, 달성 날 수 표시 확인
```

---

## 6. M5: 디자인 구현 (1시간)

### 목표
- 시안 2 디자인 실제 구현
- 레이아웃 완성
- 반응형 (모바일/데스크톱)
- 색상 & 타이포 적용

### 할 일

#### 6.1 `src/app/globals.css` - 전역 스타일
```css
:root {
  --color-primary: #10b981;
  --color-text: #1f2937;
  --color-bg: #ffffff;
  --color-border: #e5e7eb;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f9fafb;
  color: var(--color-text);
}

button {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: 0.2s;
}

button.primary {
  background: var(--color-primary);
  color: white;
}

button.primary:hover {
  background: #059669;
}
```

#### 6.2 `src/app/layout.tsx` - 레이아웃
```typescript
import Header from '@/components/Header';
import Tabs from '@/components/Tabs';
import './globals.css';

export default function RootLayout({ children }: any) {
  return (
    <html>
      <body>
        <Header />
        <Tabs />
        <main className="max-w-4xl mx-auto">{children}</main>
      </body>
    </html>
  );
}
```

#### 6.3 반응형 CSS
```css
@media (max-width: 768px) {
  .chart {
    width: 100% !important;
  }
  
  button {
    width: 100%;
    margin-bottom: 8px;
  }
}
```

### 검증 방법
```
1. 초록 배너 표시 확인
2. 상단 탭 네비게이션 확인
3. 모바일 (375px) 에서도 레이아웃 이상 없는지 확인
4. 데스크톱에서도 깔끔한지 확인
```

---

## 7. M6: QA + 최종 다듬기 (1시간)

### 목표
- 자동 테스트 (기본)
- 수동 테스트 (모바일, 데스크톱)
- 엣지 케이스 처리
- 최종 UI 다듬기

### 할 일

#### 7.1 자동 테스트 (선택사항)
```bash
npm install --save-dev jest @testing-library/react
# src/__tests__/components/BigStat.test.tsx 작성
```

#### 7.2 수동 테스트 체크리스트

**모바일 (iPhone 12 시뮬레이터 또는 실제 폰)**
- [ ] 음식 검색 가능?
- [ ] 음식 추가 후 누적 칼로리 업데이트?
- [ ] 진행 바가 매끄럽게 움직이나?
- [ ] 스트릭 배너가 크게 보이나?
- [ ] 버튼이 충분히 크고 터치하기 쉬운가?
- [ ] 탭 네비게이션 동작?
- [ ] 새로고침 후 데이터 유지?

**데스크톱 (Chrome, Safari)**
- [ ] 모든 요소가 정렬되어 보이나?
- [ ] 차트가 제대로 렌더링되나?
- [ ] 반응형 레이아웃 동작?
- [ ] 색상이 시안과 일치하나?

**엣지 케이스**
- [ ] 음식 추가 없이 페이지 열기 → 0kcal 표시?
- [ ] 음식 20개 추가 → 성능 저하 없나?
- [ ] 날짜 변경 (자정 넘김) → 새로운 일일 기록 시작?
- [ ] 특수 문자 음식명 (예: "50%&타코") → 검색 동작?
- [ ] 한글 IME 입력 → 검색 제대로 됨?

#### 7.3 최종 다듬기
- 버튼 호버 효과 추가
- 로딩 상태 스피너 추가
- 에러 메시지 (Toast) 추가
- README.md 작성

### 검증 방법
```bash
npm run dev
# 1. 모바일 에뮬레이터에서 전체 기능 테스트
# 2. 데스크톱에서 모든 차트 확인
# 3. 콘솔 에러 없는지 확인
# 4. lighthouse로 성능 체크 (선택)
```

---

## 8. 배포 체크리스트

### 필수 항목
- [ ] `.env.local` 파일이 `.gitignore`에 있나?
- [ ] README.md 작성 (셋업 가이드)
- [ ] 모든 API 라우트 테스트 완료
- [ ] Supabase RLS 정책 적용 (보안)

### 배포 준비 (V2)
```bash
# 1. GitHub에 코드 푸시
git add .
git commit -m "Initial commit: MVP"
git push origin main

# 2. Vercel 배포 (자동)
# 또는
vercel deploy
```

---

## 9. 시간 예산별 스코프 조정

### ✅ 8시간 완성 (M1~M6)
- 전체 MVP 완성
- 기록 + 통계 + 디자인 + QA

### ⏰ 5시간 (M1~M4 중심)
- 기록 기능 완료
- 주간 차트까지
- 디자인은 기본 (시간 남으면 추가)

### ⚡ 3시간 (M1~M3 중심)
- 기록 + 일일 통계만
- 주간 차트는 V1.1로 미룸

---

## 10. V2로 미루는 것

❌ 사용자 인증 (로그인)
- 이유: localStorage로 로컬 테스트 가능
- V2에서 Supabase Auth 추가

❌ 음식 DB 관리 UI
- 사용자가 음식 추가/수정 불가 (관리자만)
- V2에서 관리자 패널 추가

❌ 운동 칼로리 추적
- 스코프 외
- V2에서 고려

❌ 음식 이미지
- 시간 부족
- V2에서 추가

---

## 11. 성공 기준

### MVP 완성 = 다음 모두 만족

```
✅ 1. 음식 검색 & 추가 작동
   → 음식명 입력 → 검색 결과 → 수량 입력 → 추가

✅ 2. 일일 누적 표시
   → 섭취량 + 진행 바 + 남은 칼로리 한눈에

✅ 3. 스트릭 강조
   → "🔥 5일 연속 기록!" 배너 표시

✅ 4. 주간 통계
   → 7일 라인 차트 + 평균 + 달성도

✅ 5. 데이터 유지
   → 새로고침 후 데이터 손실 없음

✅ 6. 반응형 레이아웃
   → 모바일 + 데스크톱 모두 사용 가능

✅ 7. 오류 없음
   → 브라우저 콘솔 에러 없음
```

---

## 12. 다음 단계 (V2+)

1. **사용자 인증** (1일)
   - Supabase Auth (회원가입, 로그인)
   - 다중 디바이스 동기화

2. **음식 DB 확장** (2일)
   - USDA FoodData Central API 연동
   - 사용자 커스텀 음식 추가

3. **고급 기능** (3일)
   - 영양소 추적 (단백질, 지방, 탄수화물)
   - 식단 추천 (14일 이상 기록 후)
   - PWA (오프라인 지원)

4. **마켓팅** (지속)
   - 앱 스토어 배포
   - 소셜 공유

