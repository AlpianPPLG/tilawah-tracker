-- Groups & Challenges schema

CREATE TABLE IF NOT EXISTS groups (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  owner_user_id VARCHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS group_members (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  group_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  role ENUM('OWNER','ADMIN','MEMBER') DEFAULT 'MEMBER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(group_id, user_id),
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS challenges (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  group_id VARCHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  rules JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS challenge_participants (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  challenge_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(challenge_id, user_id),
  FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Leaderboard sample query (by completed logs within challenge date range)
-- Params: @challenge_id
SELECT 
  u.id as user_id,
  u.name,
  COUNT(CASE WHEN dl.status = 'COMPLETED' THEN 1 END) as completed_count
FROM challenge_participants cp
JOIN users u ON u.id = cp.user_id
JOIN challenges c ON c.id = cp.challenge_id
LEFT JOIN daily_logs dl ON dl.user_id = cp.user_id AND dl.log_date BETWEEN c.start_date AND c.end_date
WHERE cp.challenge_id = @challenge_id
GROUP BY u.id
ORDER BY completed_count DESC;
