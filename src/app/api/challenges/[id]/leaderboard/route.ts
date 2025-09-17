import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { leaderboard } from '@/lib/utils/groups';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (_request: NextRequest, context: { params: { id: string } }) => {
  try {
    const data = await leaderboard(context.params.id);
    return NextResponse.json<ApiResponse>({ success: true, data });
  } catch (e) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to load leaderboard' }, { status: 500 });
  }
});
