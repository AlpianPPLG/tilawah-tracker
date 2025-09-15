import { executeQuery } from '../db';
import { UserStats } from '../types';

export async function getUserStats(userId: string): Promise<UserStats> {
  try {
    // Get total habits count
    const habitsQuery = 'SELECT COUNT(*) as count FROM habits WHERE user_id = ?';
    const habitsResult = await executeQuery(habitsQuery, [userId]) as any[];
    const totalHabits = habitsResult[0]?.count || 0;

    // Get completion stats
    const completionQuery = `
      SELECT 
        COUNT(DISTINCT log_date) as total_days,
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed_logs,
        COUNT(*) as total_logs
      FROM daily_logs 
      WHERE user_id = ?
    `;
    const completionResult = await executeQuery(completionQuery, [userId]) as any[];
    const completionData = completionResult[0] || {};

    // Calculate completion percentage
    const completionPercentage = completionData.total_logs > 0 
      ? Math.round((completionData.completed_logs / completionData.total_logs) * 100)
      : 0;

    // Get current streak
    const currentStreak = await getCurrentStreak(userId);
    
    // Get longest streak
    const longestStreak = await getLongestStreak(userId);

    // Get total Quran pages read
    const quranQuery = `
      SELECT SUM(qrl.pages_read) as total_pages
      FROM daily_logs dl
      JOIN habits h ON dl.habit_id = h.id
      JOIN quran_reading_logs qrl ON dl.id = qrl.daily_log_id
      WHERE dl.user_id = ? AND h.type = 'QURAN' AND dl.status = 'COMPLETED'
    `;
    const quranResult = await executeQuery(quranQuery, [userId]) as any[];
    const totalQuranPages = quranResult[0]?.total_pages || 0;

    return {
      total_habits: totalHabits,
      completion_percentage: completionPercentage,
      current_streak: currentStreak,
      longest_streak: longestStreak,
      total_quran_pages: totalQuranPages,
      total_completed_days: completionData.total_days || 0
    };
  } catch (error) {
    console.error('Error getting user stats:', error);
    return {
      total_habits: 0,
      completion_percentage: 0,
      current_streak: 0,
      longest_streak: 0,
      total_quran_pages: 0,
      total_completed_days: 0
    };
  }
}

async function getCurrentStreak(userId: string): Promise<number> {
  try {
    // Get daily completion status for the last 30 days
    const query = `
      SELECT 
        log_date,
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed_count,
        COUNT(*) as total_habits
      FROM daily_logs dl
      JOIN habits h ON dl.habit_id = h.id
      WHERE dl.user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY log_date
      HAVING completed_count > 0
      ORDER BY log_date DESC
    `;

    const results = await executeQuery(query, [userId]) as any[];
    
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < results.length; i++) {
      const logDate = new Date(results[i].log_date);
      const daysDiff = Math.floor((today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === streak) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error('Error getting current streak:', error);
    return 0;
  }
}

async function getLongestStreak(userId: string): Promise<number> {
  try {
    const query = `
      SELECT 
        log_date,
        COUNT(CASE WHEN status = 'COMPLETED' THEN 1 END) as completed_count
      FROM daily_logs dl
      WHERE dl.user_id = ?
      GROUP BY log_date
      HAVING completed_count > 0
      ORDER BY log_date ASC
    `;

    const results = await executeQuery(query, [userId]) as any[];
    
    let longestStreak = 0;
    let currentStreak = 0;
    let lastDate = null;

    for (const row of results) {
      const currentDate = new Date(row.log_date);
      
      if (lastDate) {
        const daysDiff = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          currentStreak++;
        } else {
          longestStreak = Math.max(longestStreak, currentStreak);
          currentStreak = 1;
        }
      } else {
        currentStreak = 1;
      }
      
      lastDate = currentDate;
    }
    
    return Math.max(longestStreak, currentStreak);
  } catch (error) {
    console.error('Error getting longest streak:', error);
    return 0;
  }
}