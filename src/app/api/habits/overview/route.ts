import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getMonthlyOverview } from '@/lib/utils/habits';
import { ApiResponse } from '@/lib/types';
import { format } from 'date-fns';

export const GET = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get('month'); // format: yyyy-MM

    const now = monthParam ? new Date(`${monthParam}-01`) : new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const startStr = format(start, 'yyyy-MM-dd');
    const endStr = format(end, 'yyyy-MM-dd');

    const data = await getMonthlyOverview(user.id, startStr, endStr);

    return NextResponse.json<ApiResponse>({ success: true, data });
  } catch (error) {
    console.error('Error getting overview:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch monthly overview' },
      { status: 500 }
    );
  }
});
