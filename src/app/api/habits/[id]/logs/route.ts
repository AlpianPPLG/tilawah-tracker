import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { executeQuery } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest, { params }: { params: { id: string } }) => {
  try {
    const user = (request as any).user;
    const habitId = params.id;
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const rows = await executeQuery(
      `SELECT dl.*, h.name as habit_name, h.type as habit_type,
              qrl.id AS qrl_id, qrl.start_surah_number, qrl.start_ayah_number, qrl.end_surah_number, qrl.end_ayah_number, qrl.pages_read, qrl.notes
       FROM daily_logs dl
       JOIN habits h ON h.id = dl.habit_id
       LEFT JOIN quran_reading_logs qrl ON qrl.daily_log_id = dl.id
       WHERE dl.user_id = ? AND dl.habit_id = ?
         ${from && to ? 'AND dl.log_date BETWEEN ? AND ?' : ''}
       ORDER BY dl.log_date DESC`,
      from && to ? [user.id, habitId, from, to] : [user.id, habitId]
    ) as any[];

    return NextResponse.json<ApiResponse>({ success: true, data: rows });
  } catch (error) {
    console.error(error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to load habit logs' }, { status: 500 });
  }
});
