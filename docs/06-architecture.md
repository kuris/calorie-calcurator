# Phase 6: 아키텍처

## 1. 기술 스택 확정

### 프론트엔드
- **프레임워크**: Next.js 14+ (App Router)
- **언어**: TypeScript
- **UI 라이브러리**: React 18+ (내장)
- **상태 관리**: React Hooks (useState, useEffect)
- **스타일**: CSS Modules + Tailwind CSS (선택)
- **차트**: Recharts (주간 그래프)

### 백엔드 & 데이터베이스
- **BaaS**: Supabase (PostgreSQL 기반)
- **인증**: Supabase Auth (향후 V2)
- **실시간**: Supabase Realtime (선택)
- **API**: Supabase RLS (Row Level Security)

### 배포
- **호스팅**: Vercel (Next.js 최적화)
- **환경**: Node.js 18+ (LTS)

---

## 2. 왜 이 스택인가?

| 선택 | 이유 | 대안과의 비교 |
|------|------|-------------|
| **Next.js** | 풀스택 가능, API 라우트 내장, 배포 간편 (Vercel) | React만: 별도 백엔드 필요 |
| **Supabase** | PostgreSQL 기반 (신뢰도 높음), 인증/RLS/파일 저장 한 곳에서 | Firebase: 더 간단하지만 확장성 낮음 |
| **useState** | 현재 단순한 데이터 흐름이므로 충분함 | Zustand: 나중에 필요하면 마이그레이션 가능 |
| **TypeScript** | 코드 안정성, 재사용성, 버그 조기 발견 | Vanilla JS: 간단하지만 장기 유지보수 어려움 |
| **Recharts** | React 친화적, 반응형 차트, 간단한 API | Chart.js: 더 무겁고 설정 많음 |

---

## 3. 폴더 구조

```
calorie-calcurator/
├── docs/                    # 기획 문서 (Phase 1~5)
│   ├── 01-requirements.md
│   ├── 02-personas.md
│   ├── 03-scenarios.md
│   ├── 04-engagement.md
│   ├── 05-design.md
│   └── 06-architecture.md
│
├── public/                  # 정적 파일
│   └── favicon.ico
│
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── layout.tsx      # 루트 레이아웃
│   │   ├── page.tsx        # 홈 페이지 (/)
│   │   ├── globals.css
│   │   └── api/
│   │       ├── foods/      # API 라우트
│   │       │   ├── route.ts       # GET /api/foods
│   │       │   └── [id]/route.ts  # GET /api/foods/[id]
│   │       ├── records/
│   │       │   ├── route.ts       # POST /api/records (기록 추가)
│   │       │   └── [id]/route.ts  # DELETE /api/records/[id]
│   │       └── daily/
│   │           └── route.ts       # GET /api/daily?date=YYYY-MM-DD
│   │
│   ├── components/         # React 컴포넌트
│   │   ├── layout/
│   │   │   ├── Header.tsx         # 스트릭 배너
│   │   │   ├── Tabs.tsx           # 탭 네비게이션
│   │   │   └── Sidebar.tsx        # 사이드바 (향후)
│   │   │
│   │   ├── features/
│   │   │   ├── Record/
│   │   │   │   ├── RecordTab.tsx
│   │   │   │   ├── BigStat.tsx
│   │   │   │   ├── ProgressBar.tsx
│   │   │   │   ├── FoodSearch.tsx
│   │   │   │   ├── FoodList.tsx
│   │   │   │   └── AddFoodForm.tsx
│   │   │   │
│   │   │   ├── Stats/
│   │   │   │   ├── StatsTab.tsx
│   │   │   │   ├── WeeklyChart.tsx    # 라인 차트
│   │   │   │   ├── ProgressChart.tsx  # 바 차트
│   │   │   │   └── StatCards.tsx
│   │   │   │
│   │   │   └── Settings/
│   │   │       ├── SettingsTab.tsx
│   │   │       └── GoalSetter.tsx
│   │   │
│   │   └── common/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Modal.tsx
│   │       └── Spinner.tsx
│   │
│   ├── hooks/              # Custom Hooks
│   │   ├── useRecord.ts    # 기록 관리 로직
│   │   ├── useStats.ts     # 통계 계산 로직
│   │   └── useFoodSearch.ts # 음식 검색 로직
│   │
│   ├── lib/                # 유틸리티
│   │   ├── supabase.ts     # Supabase 클라이언트
│   │   ├── api.ts          # API 헬퍼 함수
│   │   ├── date.ts         # 날짜 유틸
│   │   ├── calc.ts         # 칼로리 계산 로직
│   │   └── types.ts        # 공용 타입 정의
│   │
│   ├── styles/             # 전역 스타일
│   │   ├── variables.css   # 디자인 토큰
│   │   └── theme.css
│   │
│   └── types/              # TypeScript 타입
│       ├── index.ts
│       └── database.ts     # Supabase 스키마
│
├── .env.local              # 환경 변수 (Supabase)
├── .env.example            # 환경 변수 템플릿
├── tsconfig.json           # TypeScript 설정
├── next.config.js          # Next.js 설정
├── package.json            # 의존성
└── README.md
```

---

## 4. 데이터 스키마 (Supabase)

### 테이블 1: `foods` (음식 마스터)

```sql
CREATE TABLE foods (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(100) NOT NULL UNIQUE,
  calories_per_unit INT NOT NULL,           -- 단위당 칼로리 (예: 1개당 150kcal)
  unit VARCHAR(20) DEFAULT 'g',             -- 단위 (개, g, ml, 공기 등)
  category VARCHAR(50),                     -- 음식 카테고리 (밥, 국, 반찬, 음료)
  is_default BOOLEAN DEFAULT TRUE,          -- 기본 음식 여부
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 인덱스
CREATE INDEX idx_foods_name ON foods(name);
CREATE INDEX idx_foods_category ON foods(category);
```

**데이터 예시**
```
id | name        | calories_per_unit | unit | category
1  | 계란 1개    | 70               | 개   | 반찬
2  | 밥 1공기    | 210              | 공기 | 밥
3  | 소고기덮밥  | 850              | 인분 | 외식
4  | 물 1컵      | 0                | 컵   | 음료
```

---

### 테이블 2: `daily_records` (일일 기록)

```sql
CREATE TABLE daily_records (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,                        -- 날짜
  calorie_goal INT DEFAULT 2000,             -- 일일 목표 칼로리
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, date)                      -- 사용자당 날짜 1개만
);

CREATE INDEX idx_daily_records_user_date ON daily_records(user_id, date);
```

---

### 테이블 3: `food_items` (기록된 음식)

```sql
CREATE TABLE food_items (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  daily_record_id BIGINT NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  food_id BIGINT NOT NULL REFERENCES foods(id),
  quantity DECIMAL(5,2) NOT NULL,            -- 수량 (예: 2개, 1.5컵)
  calories INT NOT NULL,                      -- 계산된 칼로리 (수량 × 단위당)
  recorded_at TIMESTAMP DEFAULT NOW(),       -- 기록 시간
  created_at TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (daily_record_id) REFERENCES daily_records(id)
);

CREATE INDEX idx_food_items_daily_record ON food_items(daily_record_id);
CREATE INDEX idx_food_items_recorded_at ON food_items(recorded_at);
```

**데이터 예시**
```
id | daily_record_id | food_id | quantity | calories | recorded_at
1  | 100            | 1       | 2.0      | 140      | 2026-08-03 08:30
2  | 100            | 3       | 1.0      | 850      | 2026-08-03 12:00
3  | 100            | 2       | 1.0      | 210      | 2026-08-03 18:30
```

---

### 테이블 4: `user_profiles` (사용자 설정, V2)

```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(100),
  daily_goal INT DEFAULT 2000,
  streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_record_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 5. 상태 흐름 (State Management)

### 컴포넌트 상태 (React Hooks)

```typescript
// RecordTab.tsx
const [records, setRecords] = useState<FoodItem[]>([]);
const [totalCalories, setTotalCalories] = useState<number>(0);
const [goal, setGoal] = useState<number>(2000);
const [loading, setLoading] = useState<boolean>(false);

// 기록 추가
const addFoodItem = async (foodId: number, quantity: number) => {
  const food = await fetchFood(foodId);
  const newItem: FoodItem = {
    id: generateId(),
    foodId,
    quantity,
    calories: food.calories_per_unit * quantity,
    recordedAt: new Date()
  };
  setRecords([...records, newItem]);
  setTotalCalories(totalCalories + newItem.calories);
};

// 기록 제거
const removeFoodItem = (id: string) => {
  const removed = records.find(r => r.id === id);
  setRecords(records.filter(r => r.id !== id));
  if (removed) {
    setTotalCalories(totalCalories - removed.calories);
  }
};
```

### 데이터 흐름 (Supabase + API)

```
사용자 입력
    ↓
[RecordTab] 컴포넌트 (UI)
    ↓
[useRecord 훅] (로직)
    ↓
[API 라우트] (/api/records) - Next.js
    ↓
[Supabase] (PostgreSQL)
    ↓
[일일 통계 계산] (/api/daily)
    ↓
[화면 업데이트]
```

---

## 6. API 라우트 (Next.js)

### `GET /api/foods`
음식 검색
```typescript
// src/app/api/foods/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q'); // 검색어
  
  const { data, error } = await supabase
    .from('foods')
    .select('*')
    .ilike('name', `%${query}%`)
    .limit(10);
  
  return Response.json(data);
}
```

### `POST /api/records`
음식 기록 추가
```typescript
// src/app/api/records/route.ts
export async function POST(request: Request) {
  const { userId, date, foodId, quantity } = await request.json();
  
  // 1. 일일 기록 생성 (없으면)
  const { data: dailyRecord } = await supabase
    .from('daily_records')
    .upsert({
      user_id: userId,
      date: date,
      calorie_goal: 2000
    })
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
      quantity: quantity,
      calories: food.calories_per_unit * quantity
    });
  
  return Response.json(foodItem);
}
```

### `GET /api/daily?date=YYYY-MM-DD`
일일 통계
```typescript
// src/app/api/daily/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const userId = searchParams.get('userId');
  
  const { data } = await supabase
    .from('daily_records')
    .select(`
      *,
      food_items(*)
    `)
    .eq('user_id', userId)
    .eq('date', date)
    .single();
  
  // 통계 계산
  const totalCalories = data.food_items.reduce((sum, item) => sum + item.calories, 0);
  const goalAchievement = (totalCalories / data.calorie_goal) * 100;
  
  return Response.json({
    ...data,
    totalCalories,
    goalAchievement
  });
}
```

---

## 7. 보안 고려사항

### Supabase RLS (Row Level Security)

```sql
-- daily_records 테이블: 사용자는 자신의 데이터만 보기
ALTER TABLE daily_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own records"
ON daily_records
FOR ALL
USING (auth.uid() = user_id);

-- food_items 테이블: 자신의 일일 기록과 연결된 것만
CREATE POLICY "Users can access food items of their daily records"
ON food_items
FOR ALL
USING (
  daily_record_id IN (
    SELECT id FROM daily_records WHERE user_id = auth.uid()
  )
);

-- foods 테이블: 모든 사용자 읽기 가능 (기본 음식 DB)
CREATE POLICY "Foods are readable by all"
ON foods
FOR SELECT
USING (true);
```

### 환경 변수 (.env.local)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyxxxx...

# 다른 민감한 정보는 서버 환경 변수로
SUPABASE_SERVICE_KEY=eyxxxx...  # 관리 권한 (백엔드만)
```

**주의**: `NEXT_PUBLIC_`으로 시작하면 클라이언트에 노출 (ANON_KEY는 괜찮음)

---

## 8. 타입 정의 (TypeScript)

```typescript
// src/types/index.ts

export type Food = {
  id: number;
  name: string;
  calories_per_unit: number;
  unit: string;
  category: string;
  is_default: boolean;
};

export type FoodItem = {
  id: string;
  daily_record_id: number;
  food_id: number;
  quantity: number;
  calories: number;
  recorded_at: string;
};

export type DailyRecord = {
  id: number;
  user_id: string;
  date: string;
  calorie_goal: number;
  food_items: FoodItem[];
  totalCalories?: number;
  goalAchievement?: number;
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
```

---

## 9. 의존성 (package.json)

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.2.0",
    "@supabase/supabase-js": "^2.38.0",
    "recharts": "^2.10.0",
    "date-fns": "^2.30.0"
  },
  "devDependencies": {
    "@types/node": "^20.5.0",
    "@types/react": "^18.2.0",
    "tailwindcss": "^3.3.0"
  }
}
```

---

## 10. 개발 & 배포 워크플로우

### 로컬 개발
```bash
# 1. 환경 설정
cp .env.example .env.local
# → Supabase URL, ANON_KEY 입력

# 2. 의존성 설치
npm install

# 3. 개발 서버 시작
npm run dev
# http://localhost:3000

# 4. Supabase 로컬 테스트 (선택)
supabase start
```

### 배포 (Vercel)
```bash
# 1. GitHub에 푸시
git push origin main

# 2. Vercel 자동 배포 (또는 수동)
vercel deploy

# 3. 환경 변수 설정 (Vercel Dashboard)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## 11. 마이그레이션 경로

### MVP (Phase 7)
- ✅ localStorage + Supabase 하이브리드
- ✅ useState만으로 상태 관리

### V1.1
- 사용자 인증 추가 (Supabase Auth)
- 여러 디바이스 동기화

### V2
- 상태 관리 업그레이드 (Zustand로 마이그레이션)
- 음식 데이터 API 확장 (USDA 등)
- 다크모드
- PWA 지원

---

## 12. 성능 최적화

### Next.js 레벨
- Image 컴포넌트 (자동 최적화)
- Dynamic imports (필요시 코드 분할)
- ISR (Incremental Static Regeneration) - 음식 DB

### React 레벨
- useCallback / useMemo (과도하지 않을 정도로)
- 컴포넌트 분할 (재렌더링 최소화)

### 데이터베이스 레벨
- 인덱스 활용 (검색 최적화)
- RLS 정책 효율성 (N+1 쿼리 피하기)

---

## 13. 에러 처리

```typescript
// API 에러 처리
try {
  const response = await fetch('/api/records', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  return await response.json();
} catch (error) {
  console.error('Failed to add food:', error);
  // 사용자 피드백: Toast 메시지
  showToast('음식 추가 실패. 다시 시도해주세요.', 'error');
}
```

