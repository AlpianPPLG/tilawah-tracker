import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getUserQuranProgress } from '@/lib/utils/quran';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const data = await getUserQuranProgress(user.id);
    return NextResponse.json<ApiResponse>({ success: true, data });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to load progress' }, { status: 500 });
  }
});
