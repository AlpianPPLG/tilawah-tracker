// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  created_at: Date;
  updated_at: Date;
}

// Habit Types
export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  type: 'QURAN' | 'GENERAL' | 'DZIKIR' | 'DUHA' | 'TAHAJJUD';
  created_at: Date;
}

// Daily Log Types
export interface DailyLog {
  id: string;
  user_id: string;
  habit_id: string;
  log_date: string;
  status: 'COMPLETED' | 'SKIPPED';
  created_at: Date;
}

// Quran Reading Log Types
export interface QuranReadingLog {
  id: string;
  daily_log_id: string;
  start_surah_number: number;
  start_ayah_number: number;
  end_surah_number: number;
  end_ayah_number: number;
  pages_read?: number;
  notes?: string;
  created_at: Date;
}

// Combined Types for API responses
export interface HabitWithStatus extends Habit {
  status?: 'COMPLETED' | 'SKIPPED' | 'PENDING';
  daily_log_id?: string;
}

export interface DailyLogWithQuran extends DailyLog {
  quran_reading?: QuranReadingLog;
  habit?: Habit;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// Statistics Types
export interface UserStats {
  total_habits: number;
  completion_percentage: number;
  current_streak: number;
  longest_streak: number;
  total_quran_pages: number;
  total_completed_days: number;
}

// Auth Types
export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

// Goals & Milestones
export interface Goal {
  id: string;
  user_id: string;
  goal_type: 'QURAN_PAGES' | 'HABIT_COUNT';
  habit_id?: string | null;
  target_value: number;
  period: 'WEEK' | 'MONTH';
  start_date: string; // yyyy-MM-dd
  end_date: string;   // yyyy-MM-dd
  created_at: Date;
}

// Groups & Challenges
export interface Group {
  id: string;
  owner_user_id: string;
  name: string;
  created_at: Date;
}

export interface Challenge {
  id: string;
  group_id: string;
  name: string;
  description?: string;
  start_date: string;
  end_date: string;
  rules?: any;
  created_at: Date;
}

export interface LeaderboardEntry {
  user_id: string;
  name: string;
  completed_count: number;
}

// Quotes
export interface Quote {
  id: number;
  text: string;
  source?: string;
  created_at: Date;
}