import { executeQuery } from '../db';
import { Goal } from '../types';

export async function listGoals(userId: string): Promise<Goal[]> {
  const rows = await executeQuery(
    'SELECT * FROM goals WHERE user_id = ? ORDER BY start_date DESC',
    [userId]
  ) as Goal[];
  return rows;
}

export async function createGoal(userId: string, data: Omit<Goal, 'id' | 'user_id' | 'created_at'>): Promise<Goal | null> {
  const { goal_type, habit_id = null, target_value, period, start_date, end_date } = data as any;
  await executeQuery(
    'INSERT INTO goals (user_id, goal_type, habit_id, target_value, period, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, goal_type, habit_id, target_value, period, start_date, end_date]
  );
  const rows = await executeQuery(
    'SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
    [userId]
  ) as Goal[];
  return rows[0] ?? null;
}

export async function updateGoal(userId: string, id: string, data: Partial<Goal>): Promise<Goal | null> {
  const fields: string[] = [];
  const values: any[] = [];
  if (data.goal_type) { fields.push('goal_type = ?'); values.push(data.goal_type); }
  if (data.habit_id !== undefined) { fields.push('habit_id = ?'); values.push(data.habit_id); }
  if (data.target_value !== undefined) { fields.push('target_value = ?'); values.push(data.target_value); }
  if (data.period) { fields.push('period = ?'); values.push(data.period); }
  if (data.start_date) { fields.push('start_date = ?'); values.push(data.start_date); }
  if (data.end_date) { fields.push('end_date = ?'); values.push(data.end_date); }
  if (fields.length === 0) return null;

  values.push(id, userId);
  await executeQuery(`UPDATE goals SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`, values);
  const rows = await executeQuery('SELECT * FROM goals WHERE id = ? AND user_id = ? LIMIT 1', [id, userId]) as Goal[];
  return rows[0] ?? null;
}

export async function deleteGoal(userId: string, id: string): Promise<boolean> {
  await executeQuery('DELETE FROM goals WHERE id = ? AND user_id = ?', [id, userId]);
  return true;
}

export async function goalsSummary(
  userId: string,
  period: 'WEEK' | 'MONTH',
  startDate: string,
  endDate: string
): Promise<Array<{ goal: Goal; progress_value: number; percent: number; on_track: boolean }>> {
  const goals = await executeQuery(
    'SELECT * FROM goals WHERE user_id = ? AND period = ? AND start_date = ? AND end_date = ? ORDER BY created_at DESC',
    [userId, period, startDate, endDate]
  ) as Goal[];

  const results: Array<{ goal: Goal; progress_value: number; percent: number; on_track: boolean }> = [];

  for (const g of goals) {
    let progress = 0;
    if (g.goal_type === 'QURAN_PAGES') {
      const row = await executeQuery(
        `SELECT COALESCE(SUM(qrl.pages_read),0) as pages
         FROM daily_logs dl
         JOIN quran_reading_logs qrl ON qrl.daily_log_id = dl.id
         WHERE dl.user_id = ? AND dl.log_date BETWEEN ? AND ?`,
        [userId, startDate, endDate]
      ) as any[];
      progress = row[0]?.pages || 0;
    } else if (g.goal_type === 'HABIT_COUNT') {
      const row = await executeQuery(
        `SELECT COUNT(*) as cnt
         FROM daily_logs
         WHERE user_id = ? AND habit_id = ? AND status='COMPLETED' AND log_date BETWEEN ? AND ?`,
        [userId, g.habit_id, startDate, endDate]
      ) as any[];
      progress = row[0]?.cnt || 0;
    }
    const percent = g.target_value > 0 ? Math.min(100, Math.round((progress / g.target_value) * 100)) : 0;

    // On track heuristic: expected progress proportional to elapsed days
    const daysTotal = (new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000 + 1;
    const daysElapsed = (new Date().getTime() - new Date(startDate).getTime()) / 86400000 + 1;
    const expected = g.target_value * Math.min(1, Math.max(0, daysElapsed / daysTotal));
    const on_track = progress >= expected * 0.9; // 90% threshold

    results.push({ goal: g, progress_value: progress, percent, on_track });
  }

  return results;
}
