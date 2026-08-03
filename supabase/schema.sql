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

-- Create daily_records table
CREATE TABLE IF NOT EXISTS daily_records (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  date DATE NOT NULL UNIQUE,
  calorie_goal INT DEFAULT 2000,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create food_items table
CREATE TABLE IF NOT EXISTS food_items (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  daily_record_id BIGINT NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  food_id BIGINT NOT NULL REFERENCES foods(id),
  quantity DECIMAL(5,2) NOT NULL,
  calories INT NOT NULL,
  recorded_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);
CREATE INDEX IF NOT EXISTS idx_foods_category ON foods(category);
CREATE INDEX IF NOT EXISTS idx_daily_records_date ON daily_records(date);
CREATE INDEX IF NOT EXISTS idx_food_items_daily_record ON food_items(daily_record_id);
CREATE INDEX IF NOT EXISTS idx_food_items_recorded_at ON food_items(recorded_at);
