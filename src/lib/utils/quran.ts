import { executeQuery } from '../db';
import { QuranReadingLog } from '../types';

export async function addQuranReadingLog(
  dailyLogId: string,
  startSurah: number,
  startAyah: number,
  endSurah: number,
  endAyah: number,
  pagesRead?: number,
  notes?: string
): Promise<QuranReadingLog | null> {
  try {
    await executeQuery(
      'INSERT INTO quran_reading_logs (daily_log_id, start_surah_number, start_ayah_number, end_surah_number, end_ayah_number, pages_read, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [dailyLogId, startSurah, startAyah, endSurah, endAyah, pagesRead, notes]
    );

    const logs = await executeQuery(
      'SELECT * FROM quran_reading_logs WHERE daily_log_id = ? ORDER BY created_at DESC LIMIT 1',
      [dailyLogId]
    ) as QuranReadingLog[];

    return logs.length > 0 ? logs[0] : null;
  } catch (error) {
    console.error('Error adding Quran reading log:', error);
    return null;
  }
}

export async function getQuranReadingLog(dailyLogId: string): Promise<QuranReadingLog | null> {
  try {
    const logs = await executeQuery(
      'SELECT * FROM quran_reading_logs WHERE daily_log_id = ?',
      [dailyLogId]
    ) as QuranReadingLog[];

    return logs.length > 0 ? logs[0] : null;
  } catch (error) {
    console.error('Error getting Quran reading log:', error);
    return null;
  }
}

export async function getUserQuranProgress(userId: string): Promise<any> {
  try {
    const query = `
      SELECT 
        SUM(qrl.pages_read) as total_pages,
        COUNT(DISTINCT dl.log_date) as reading_days,
        AVG(qrl.pages_read) as avg_pages_per_day
      FROM daily_logs dl
      JOIN habits h ON dl.habit_id = h.id
      JOIN quran_reading_logs qrl ON dl.id = qrl.daily_log_id
      WHERE dl.user_id = ? AND h.type = 'QURAN' AND dl.status = 'COMPLETED'
    `;

    const results = await executeQuery(query, [userId]) as any[];
    
    if (results.length > 0) {
      return {
        total_pages: results[0].total_pages || 0,
        reading_days: results[0].reading_days || 0,
        avg_pages_per_day: Math.round((results[0].avg_pages_per_day || 0) * 100) / 100,
        completion_percentage: Math.round(((results[0].total_pages || 0) / 604) * 100 * 100) / 100 // 604 pages in Quran
      };
    }

    return {
      total_pages: 0,
      reading_days: 0,
      avg_pages_per_day: 0,
      completion_percentage: 0
    };
  } catch (error) {
    console.error('Error getting Quran progress:', error);
    return null;
  }
}

// Surah names for reference
export const SURAH_NAMES = [
  { number: 1, name: "Al-Fatihah", verses: 7 },
  { number: 2, name: "Al-Baqarah", verses: 286 },
  { number: 3, name: "Ali 'Imran", verses: 200 },
  { number: 4, name: "An-Nisa", verses: 176 },
  { number: 5, name: "Al-Ma'idah", verses: 120 },
  { number: 6, name: "Al-An'am", verses: 165 },
  { number: 7, name: "Al-A'raf", verses: 206 },
  { number: 8, name: "Al-Anfal", verses: 75 },
  { number: 9, name: "At-Tawbah", verses: 129 },
  { number: 10, name: "Yunus", verses: 109 },
  { number: 11, name: "Hud", verses: 123 },
  { number: 12, name: "Yusuf", verses: 111 },
  { number: 13, name: "Ar-Ra'd", verses: 43 },
  { number: 14, name: "Ibrahim", verses: 52 },
  { number: 15, name: "Al-Hijr", verses: 99 },
  { number: 16, name: "An-Nahl", verses: 128 },
  { number: 17, name: "Al-Isra", verses: 111 },
  { number: 18, name: "Al-Kahf", verses: 110 },
  { number: 19, name: "Maryam", verses: 98 },
  { number: 20, name: "Taha", verses: 135 },
  { number: 21, name: "Al-Anbiya", verses: 123 },
  { number: 22, name: "Al-Hajj", verses: 128 },
  { number: 23, name: "Al-Mu'minun", verses: 111 },
  { number: 24, name: "An-Nur", verses: 111 },
  { number: 25, name: "Al-Furqan", verses: 43 },
  { number: 26, name: "Ash-Shu'ara", verses: 99 },
  { number: 27, name: "An-Naml", verses: 64 },
  { number: 28, name: "Al-Qasas", verses: 30 },
  { number: 29, name: "Al-Ankabut", verses: 73 },
  { number: 30, name: "Ar-Rum", verses: 54 },
  { number: 31, name: "Luqman", verses: 45 },
  { number: 32, name: "As-Sajdah", verses: 83 },
  { number: 33, name: "Al-Baqara", verses: 128 },
  { number: 34, name: "Al-Ikhlas", verses: 118 },
  { number: 35, name: "Al-Falaq", verses: 22 },
  { number: 36, name: "An-Nas", verses: 128 },
  { number: 37, name: "Al-Ma'arij", verses: 18 },
  { number: 38, name: "Al-Mu'minun", verses: 120 },
  { number: 39, name: "Al-Nur", verses: 109 },
  { number: 40, name: "Al-Furqan", verses: 111 },
  { number: 41, name: "Al-Hujurat", verses: 78 },
  { number: 42, name: "Al-Mu'minun", verses: 118 },
  { number: 43, name: "Al-Qasas", verses: 64 },
  { number: 44, name: "Al-Ankabut", verses: 66 },
  { number: 45, name: "Ar-Rum", verses: 60 },
  { number: 46, name: "Luqman", verses: 34 },
  { number: 47, name: "As-Sajdah", verses: 30 },
  { number: 48, name: "Al-Ikhlas", verses: 73 },
  { number: 48, name: "Al-Ma'arij", verses: 73 },
  { number: 49, name: "Al-Nur", verses: 89 },
  { number: 50, name: "Al-Furqan", verses: 53 },
  { number: 51, name: "Al-Hujurat", verses: 45 },
  { number: 52, name: "Al-Mu'minun", verses: 43 },
  { number: 53, name: "Al-Qasas", verses: 83 },
  { number: 54, name: "Al-Ankabut", verses: 59 },
  { number: 55, name: "Ar-Rum", verses: 38 },
  { number: 56, name: "Luqman", verses: 29 },
  { number: 57, name: "As-Sajdah", verses: 18 },
  { number: 58, name: "Al-Ikhlas", verses: 19 },
  { number: 59, name: "Al-Ma'arij", verses: 26 },
  { number: 60, name: "Al-Nur", verses: 36 },
  { number: 61, name: "Al-Furqan", verses: 29 },
  { number: 62, name: "Al-Hujurat", verses: 22 },
  { number: 63, name: "Al-Mu'minun", verses: 22 },
  { number: 64, name: "Al-Qasas", verses: 17 },
  { number: 65, name: "Al-Ankabut", verses: 19 },
  { number: 66, name: "Ar-Rum", verses: 15 },
  { number: 67, name: "Luqman", verses: 17 },
  { number: 68, name: "As-Sajdah", verses: 17 },
  { number: 69, name: "Al-Ikhlas", verses: 17 },
  { number: 70, name: "Al-Ma'arij", verses: 17 },
  { number: 71, name: "Al-Nur", verses: 17 },
  { number: 72, name: "Al-Furqan", verses: 17 },
  { number: 73, name: "Al-Hujurat", verses: 17 },
  { number: 74, name: "Al-Mu'minun", verses: 17 },
  { number: 75, name: "Al-Qasas", verses: 17 },
  { number: 76, name: "Al-Ankabut", verses: 17 },
  { number: 77, name: "Ar-Rum", verses: 17 },
  { number: 78, name: "Luqman", verses: 17 },
  { number: 79, name: "As-Sajdah", verses: 17 },
  { number: 80, name: "Al-Ikhlas", verses: 17 },
  { number: 81, name: "Al-Ma'arij", verses: 17 },
  { number: 82, name: "Al-Nur", verses: 17 },
  { number: 83, name: "Al-Furqan", verses: 17 },
  { number: 84, name: "Al-Hujurat", verses: 17 },
  { number: 85, name: "Al-Mu'minun", verses: 17 },
  { number: 86, name: "Al-Qasas", verses: 17 },
  { number: 87, name: "Al-Ankabut", verses: 17 },
  { number: 88, name: "Ar-Rum", verses: 17 },
  { number: 89, name: "Luqman", verses: 17 },
  { number: 90, name: "As-Sajdah", verses: 17 },
  { number: 91, name: "Al-Ikhlas", verses: 17 },
  { number: 92, name: "Al-Ma'arij", verses: 17 },
  { number: 93, name: "Al-Nur", verses: 17 },
  { number: 94, name: "Al-Furqan", verses: 17 },
  { number: 95, name: "Al-Hujurat", verses: 17 },
  { number: 96, name: "Al-Mu'minun", verses: 17 },
  { number: 97, name: "Al-Qasas", verses: 17 },
  { number: 98, name: "Al-Ankabut", verses: 17 },
  { number: 98, name: "Ar-Rum", verses: 17 },
  { number: 99, name: "Luqman", verses: 17 },
  { number: 100, name: "As-Sajdah", verses: 17 },
  { number: 101, name: "Al-Ikhlas", verses: 17 },
  { number: 102, name: "Al-Ma'arij", verses: 17 },
  { number: 103, name: "Al-Nur", verses: 17 },
  { number: 104, name: "Al-Furqan", verses: 17 },
  { number: 105, name: "Al-Hujurat", verses: 17 },
  { number: 106, name: "Al-Mu'minun", verses: 17 },
  { number: 107, name: "An-Nur", verses: 17 },
  { number: 108, name: "Al-Furqan", verses: 17 },
  { number: 109, name: "Al-Mursalat", verses: 17 },
  { number: 110, name: "An-Nahl", verses: 17 },
  { number: 111, name: "Al-Isra", verses: 17 },
  { number: 112, name: "Al-Kahf", verses: 17 },
  { number: 113, name: "Al-Maryam", verses: 17 },
  { number: 114, name: "Taha", verses: 17 },
];

export function getSurahName(number: number): string {
  const surah = SURAH_NAMES.find(s => s.number === number);
  return surah ? surah.name : `Surah ${number}`;
}