import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getRangeOverview, getByHabitCompletion } from '@/lib/utils/habits';
import { ApiResponse } from '@/lib/types';
import { format } from 'date-fns';

export const GET = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const end = new Date(now.getFullYear(), 11, 31);
    const startStr = format(start, 'yyyy-MM-dd');
    const endStr = format(end, 'yyyy-MM-dd');

    const [byDay, byHabit] = await Promise.all([
      getRangeOverview(user.id, startStr, endStr),
      getByHabitCompletion(user.id, startStr, endStr),
    ]);

    return NextResponse.json<ApiResponse>({ success: true, data: { byDay, byHabit } });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch yearly report' }, { status: 500 });
  }
});
