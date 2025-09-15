import { executeQuery } from '../db';
import { Habit, HabitWithStatus, DailyLog } from '../types';
import { format } from 'date-fns';

export async function getUserHabits(userId: string): Promise<Habit[]> {
  try {
    const results = await executeQuery(
      'SELECT * FROM habits WHERE user_id = ? ORDER BY created_at ASC',
      [userId]
    ) as Habit[];
    
    return results;
  } catch (error) {
    console.error('Error getting user habits:', error);
    return [];
  }
}

export async function getRangeOverview(
  userId: string,
  startDate: string,
  endDate: string
): Promise<{ date: string; total: number; completed: number }[]> {
  // identical to monthly overview but semantically named
  return getMonthlyOverview(userId, startDate, endDate);
}

export async function getByHabitCompletion(
  userId: string,
  startDate: string,
  endDate: string
): Promise<{ name: string; type: string; completed_count: number; total_count: number }[]> {
  try {
    const query = `
      SELECT 
        h.name,
        h.type,
        SUM(CASE WHEN dl.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_count,
        COUNT(dl.id) AS total_count
      FROM habits h
      LEFT JOIN daily_logs dl ON dl.habit_id = h.id AND dl.user_id = h.user_id
        AND dl.log_date BETWEEN ? AND ?
      WHERE h.user_id = ?
      GROUP BY h.id
      ORDER BY completed_count DESC
    `;
    const rows = await executeQuery(query, [startDate, endDate, userId]) as any[];
    return rows;
  } catch (error) {
    console.error('Error getting by habit completion:', error);
    return [];
  }
}

export async function getMonthlyOverview(
  userId: string,
  startDate: string,
  endDate: string
): Promise<{ date: string; total: number; completed: number }[]> {
  try {
    const query = `
      SELECT 
        DATE(log_date) as date,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed
      FROM daily_logs
      WHERE user_id = ? AND log_date BETWEEN ? AND ?
      GROUP BY DATE(log_date)
      ORDER BY DATE(log_date) ASC
    `;
    const rows = await executeQuery(query, [userId, startDate, endDate]) as any[];
    return rows.map(r => ({ date: format(new Date(r.date), 'yyyy-MM-dd'), total: r.total, completed: r.completed }));
  } catch (error) {
    console.error('Error getting monthly overview:', error);
    return [];
  }
}

export async function getHabitsWithStatus(userId: string, date: string): Promise<HabitWithStatus[]> {
  try {
    const query = `
      SELECT 
        h.*,
        dl.id as daily_log_id,
        dl.status
      FROM habits h
      LEFT JOIN daily_logs dl ON h.id = dl.habit_id AND dl.log_date = ? AND dl.user_id = ?
      WHERE h.user_id = ?
      ORDER BY h.created_at ASC
    `;
    
    const results = await executeQuery(query, [date, userId, userId]) as any[];
    
    return results.map(row => ({
      id: row.id,
      user_id: row.user_id,
      name: row.name,
      description: row.description,
      type: row.type,
      created_at: row.created_at,
      status: row.status || 'PENDING',
      daily_log_id: row.daily_log_id
    }));
  } catch (error) {
    console.error('Error getting habits with status:', error);
    return [];
  }
}

export async function createHabit(userId: string, name: string, description: string, type: 'QURAN' | 'GENERAL' | 'DZIKIR' | 'DUHA'): Promise<Habit | null> {
  try {
    await executeQuery(
      'INSERT INTO habits (user_id, name, description, type) VALUES (?, ?, ?, ?)',
      [userId, name, description, type]
    );
    
    const habits = await executeQuery(
      'SELECT * FROM habits WHERE user_id = ? AND name = ? ORDER BY created_at DESC LIMIT 1',
      [userId, name]
    ) as Habit[];
    
    return habits.length > 0 ? habits[0] : null;
  } catch (error) {
    console.error('Error creating habit:', error);
    return null;
  }
}

export async function updateHabitStatus(
  userId: string, 
  habitId: string, 
  date: string, 
  status: 'COMPLETED' | 'SKIPPED'
): Promise<DailyLog | null> {
  try {
    // Check if log already exists
    const existingLogs = await executeQuery(
      'SELECT * FROM daily_logs WHERE user_id = ? AND habit_id = ? AND log_date = ?',
      [userId, habitId, date]
    ) as DailyLog[];

    if (existingLogs.length > 0) {
      // Update existing log
      await executeQuery(
        'UPDATE daily_logs SET status = ? WHERE id = ?',
        [status, existingLogs[0].id]
      );
      return existingLogs[0];
    } else {
      // Create new log
      await executeQuery(
        'INSERT INTO daily_logs (user_id, habit_id, log_date, status) VALUES (?, ?, ?, ?)',
        [userId, habitId, date, status]
      );
      
      const newLogs = await executeQuery(
        'SELECT * FROM daily_logs WHERE user_id = ? AND habit_id = ? AND log_date = ?',
        [userId, habitId, date]
      ) as DailyLog[];
      
      return newLogs.length > 0 ? newLogs[0] : null;
    }
  } catch (error) {
    console.error('Error updating habit status:', error);
    return null;
  }
}

export async function updateHabit(
  userId: string,
  habitId: string,
  data: { name?: string; description?: string; type?: 'QURAN' | 'GENERAL' | 'DZIKIR' | 'DUHA' }
): Promise<Habit | null> {
  try {
    // Build dynamic update query only for provided fields
    const fields: string[] = [];
    const values: any[] = [];
    if (typeof data.name === 'string') {
      fields.push('name = ?');
      values.push(data.name);
    }
    if (typeof data.description === 'string') {
      fields.push('description = ?');
      values.push(data.description);
    }
    if (typeof data.type === 'string') {
      fields.push('type = ?');
      values.push(data.type);
    }

    if (fields.length === 0) {
      return null; // nothing to update
    }

    values.push(habitId, userId);
    const query = `UPDATE habits SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    await executeQuery(query, values);

    const rows = await executeQuery(
      'SELECT * FROM habits WHERE id = ? AND user_id = ? LIMIT 1',
      [habitId, userId]
    ) as Habit[];
    return rows.length ? rows[0] : null;
  } catch (error) {
    console.error('Error updating habit:', error);
    return null;
  }
}

export async function deleteHabit(userId: string, habitId: string): Promise<boolean> {
  try {
    await executeQuery(
      'DELETE FROM habits WHERE id = ? AND user_id = ?',
      [habitId, userId]
    );
    return true;
  } catch (error) {
    console.error('Error deleting habit:', error);
    return false;
  }
}