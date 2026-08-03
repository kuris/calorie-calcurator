-- Create foods table
CREATE TABLE IF NOT EXISTS foods (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name VARCHAR(100) NOT NULL UNIQUE,
  calories_per_unit INT NOT NULL,
  unit VARCHAR(20) DEFAULT 'g',
  category VARCHAR(50),
  is_default BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_records (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  date DATE NOT NULL UNIQUE,
  calorie_goal INT DEFAULT 2000,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS food_items (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  daily_record_id BIGINT NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  food_id BIGINT NOT NULL REFERENCES foods(id),
  quantity DECIMAL(5,2) NOT NULL,
  calories INT NOT NULL,
  recorded_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);
CREATE INDEX IF NOT EXISTS idx_foods_category ON foods(category);
CREATE INDEX IF NOT EXISTS idx_daily_records_date ON daily_records(date);
CREATE INDEX IF NOT EXISTS idx_food_items_daily_record ON food_items(daily_record_id);
CREATE INDEX IF NOT EXISTS idx_food_items_recorded_at ON food_items(recorded_at);

INSERT INTO foods (name, calories_per_unit, unit, category) VALUES
('밥 1공기', 210, '공기', '밥'),
('흰쌀밥 1숟가락', 35, '숟가락', '밥'),
('현미밥 1공기', 220, '공기', '밥'),
('보리밥 1공기', 200, '공기', '밥'),
('주먹밥 1개', 150, '개', '밥'),
('미역국 1대', 50, '대', '국'),
('된장국 1대', 80, '대', '국'),
('갈비탕 1碗', 250, '碗', '국'),
('삼계탕 1인분', 450, '인분', '국'),
('육개장 1碗', 220, '碗', '국'),
('감자국 1대', 70, '대', '국'),
('계란국 1대', 90, '대', '국'),
('죽순국 1대', 60, '대', '국'),
('계란 1개', 70, '개', '반찬'),
('계란말이', 150, '인분', '반찬'),
('계란후라이 1개', 100, '개', '반찬'),
('계란 계란장 1개', 75, '개', '반찬'),
('고추장 1숟가락', 10, '숟가락', '반찬'),
('고추장 볶음 1인분', 80, '인분', '반찬'),
('김 1장', 5, '장', '반찬'),
('미역 무침 1인분', 45, '인분', '반찬'),
('나물 1인분', 60, '인분', '반찬'),
('콩나물 1인분', 65, '인분', '반찬'),
('시금치 1인분', 30, '인분', '반찬'),
('깻잎 1인분', 25, '인분', '반찬'),
('오이볶음 1인분', 50, '인분', '반찬'),
('가지볶음 1인분', 55, '인분', '반찬'),
('무 1큰술', 15, '큰술', '반찬'),
('느타리버섯 1인분', 40, '인분', '반찬'),
('멸치 1인분', 120, '인분', '반찬'),
('쌈장 1숟가락', 20, '숟가락', '반찬'),
('소고기덮밥 1인분', 850, '인분', '외식'),
('김밥 1롤', 250, '롤', '외식'),
('김밥 1줄', 80, '줄', '외식'),
('만두 1개', 45, '개', '외식'),
('돈까스 1인분', 750, '인분', '외식'),
('라면 1그릇', 450, '그릇', '외식'),
('우동 1그릇', 420, '그릇', '외식'),
('떡볶이 1인분', 420, '인분', '외식'),
('순두부찌개 1인분', 380, '인분', '외식'),
('된장찌개 1인분', 350, '인분', '외식'),
('부대찌개 1인분', 420, '인분', '외식'),
('불고기 1인분', 650, '인분', '외식'),
('갈비 1인분', 720, '인분', '외식'),
('삼겹살 1인분', 680, '인분', '외식'),
('치킨 1마리', 1200, '마리', '외식'),
('피자 1조각', 280, '조각', '외식'),
('햄버거 1개', 550, '개', '외식'),
('핫도그 1개', 320, '개', '외식'),
('물 1컵', 0, '컵', '음료'),
('우유 1컵', 150, '컵', '음료'),
('무가당 요거트 1개', 80, '개', '음료'),
('요거트 1개', 150, '개', '음료'),
('커피 1잔', 5, '잔', '음료'),
('아메리카노 1잔', 10, '잔', '음료'),
('라떼 1잔', 150, '잔', '음료'),
('카푸치노 1잔', 140, '잔', '음료'),
('녹차 1잔', 5, '잔', '음료'),
('오렌지주스 1잔', 110, '잔', '음료'),
('사과주스 1잔', 120, '잔', '음료'),
('포도주스 1잔', 130, '잔', '음료'),
('콜라 1캔', 140, '캔', '음료'),
('사이다 1캔', 130, '캔', '음료'),
('스프라이트 1캔', 140, '캔', '음료'),
('비타민음료 1병', 100, '병', '음료');
