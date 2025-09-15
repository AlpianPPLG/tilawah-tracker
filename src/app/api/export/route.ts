import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { executeQuery } from '@/lib/db';

function toCsv(rows: any[], headers: string[]): string {
  const escape = (v: any) => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g, '""');
    if (s.search(/[",\n]/) >= 0) return `"${s}"`;
    return s;
  };
  const head = headers.join(',');
  const body = rows.map(r => headers.map(h => escape(r[h])).join(',')).join('\n');
  return `${head}\n${body}`;
}

export const GET = withAuth(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') || 'csv';
  if (format !== 'csv') {
    return NextResponse.json({ success: false, error: 'Unsupported format' }, { status: 400 });
  }

  const user = (request as any).user;
  // Fetch data
  const habits = await executeQuery('SELECT id, name, description, type, created_at FROM habits WHERE user_id = ? ORDER BY created_at ASC', [user.id]) as any[];
  const logs = await executeQuery('SELECT id, habit_id, log_date, status, created_at FROM daily_logs WHERE user_id = ? ORDER BY log_date ASC', [user.id]) as any[];
  const quranLogs = await executeQuery('SELECT id, daily_log_id, start_surah_number, start_ayah_number, end_surah_number, end_ayah_number, pages_read, notes, created_at FROM quran_reading_logs WHERE daily_log_id IN (SELECT id FROM daily_logs WHERE user_id = ?)', [user.id]) as any[];

  const parts: string[] = [];
  parts.push('# habits');
  parts.push(toCsv(habits, ['id','name','description','type','created_at']));
  parts.push('\n# daily_logs');
  parts.push(toCsv(logs, ['id','habit_id','log_date','status','created_at']));
  parts.push('\n# quran_reading_logs');
  parts.push(toCsv(quranLogs, ['id','daily_log_id','start_surah_number','start_ayah_number','end_surah_number','end_ayah_number','pages_read','notes','created_at']));

  const content = parts.join('\n');
  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="tilawah_export_${new Date().toISOString().slice(0,10)}.csv"`,
    }
  });
});
