-- Goals & Milestones schema
-- Period can be WEEK or MONTH. For Quran pages, use type='QURAN_PAGES'; for habit frequency use type='HABIT_COUNT'.

CREATE TABLE IF NOT EXISTS goals (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  -- goal_type: 'QURAN_PAGES' (target_value=pages) | 'HABIT_COUNT' (target_value=times)
  goal_type ENUM('QURAN_PAGES','HABIT_COUNT') NOT NULL,
  habit_id VARCHAR(36) NULL,
  target_value INT NOT NULL,
  period ENUM('WEEK','MONTH') NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE SET NULL
);

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_goals_user_period ON goals(user_id, period, start_date, end_date);
