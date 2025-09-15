import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getHabitsWithStatus, updateHabitStatus } from '@/lib/utils/habits';
import { addQuranReadingLog } from '@/lib/utils/quran';
import { ApiResponse, HabitWithStatus } from '@/lib/types';
import { format } from 'date-fns';

const getHandler = async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || format(new Date(), 'yyyy-MM-dd');

    const habits = await getHabitsWithStatus(user.id, date);

    return NextResponse.json<ApiResponse<HabitWithStatus[]>>({
      success: true,
      data: habits
    });
  } catch (error) {
    console.error('Error getting daily habits:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch daily habits' },
      { status: 500 }
    );
  }
};

const postHandler = async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { habitId, status, date, quranReading } = body;

    if (!habitId || !status) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Habit ID and status are required' },
        { status: 400 }
      );
    }

    const logDate = date || format(new Date(), 'yyyy-MM-dd');
    const dailyLog = await updateHabitStatus(user.id, habitId, logDate, status);

    if (!dailyLog) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Failed to update habit status' },
        { status: 500 }
      );
    }

    // If this is a Quran habit and has reading details, add Quran reading log
    if (quranReading && dailyLog.id) {
      const {
        startSurah,
        startAyah,
        endSurah,
        endAyah,
        pagesRead,
        notes
      } = quranReading;

      await addQuranReadingLog(
        dailyLog.id,
        startSurah,
        startAyah,
        endSurah,
        endAyah,
        pagesRead,
        notes
      );
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { message: 'Habit status updated successfully' }
    });
  } catch (error) {
    console.error('Error updating habit status:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to update habit status' },
      { status: 500 }
    );
  }
};

export const GET = withAuth(getHandler);
export const POST = withAuth(postHandler);