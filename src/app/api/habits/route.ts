import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getUserHabits, createHabit, updateHabit, deleteHabit } from '@/lib/utils/habits';
import { ApiResponse, Habit } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const habits = await getUserHabits(user.id);

    return NextResponse.json<ApiResponse<Habit[]>>({
      success: true,
      data: habits
    });
  } catch (error) {
    console.error('Error getting habits:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch habits' },
      { status: 500 }
    );
  }
});

export const PUT = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { id, name, description, type } = body;

    if (!id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Habit ID is required' },
        { status: 400 }
      );
    }

    const updated = await updateHabit(user.id, id, { name, description, type });
    if (!updated) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Failed to update habit' },
        { status: 500 }
      );
    }

    return NextResponse.json<ApiResponse<Habit>>({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error('Error updating habit:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to update habit' },
      { status: 500 }
    );
  }
});

export const DELETE = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Habit ID is required' },
        { status: 400 }
      );
    }

    const ok = await deleteHabit(user.id, id);
    if (!ok) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Failed to delete habit' },
        { status: 500 }
      );
    }

    return NextResponse.json<ApiResponse>({ success: true });
  } catch (error) {
    console.error('Error deleting habit:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to delete habit' },
      { status: 500 }
    );
  }
});

export const POST = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { name, description, type } = body;

    if (!name || !type) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Name and type are required' },
        { status: 400 }
      );
    }

    const habit = await createHabit(user.id, name, description || '', type);
    
    if (!habit) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Failed to create habit' },
        { status: 500 }
      );
    }

    return NextResponse.json<ApiResponse<Habit>>({
      success: true,
      data: habit
    });
  } catch (error) {
    console.error('Error creating habit:', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to create habit' },
      { status: 500 }
    );
  }
});