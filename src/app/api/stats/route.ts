import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getUserStats } from '@/lib/utils/stats';
import { getUserQuranProgress } from '@/lib/utils/quran';
import { ApiResponse, UserStats } from '@/lib/types';

const getHandler = async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    
    const [stats, quranProgress] = await Promise.all([
      getUserStats(user.id),
      getUserQuranProgress(user.id)
    ]);

    return NextResponse.json<ApiResponse<UserStats & any>>({
      success: true,
      data: {
        ...stats,
        quran_progress: quranProgress
      }
    });
  } catch (error) {
    console.error('Error getting user stats:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
};

export const GET = withAuth(getHandler);