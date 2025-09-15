import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { listGoals, createGoal, updateGoal, deleteGoal, goalsSummary } from '@/lib/utils/goals';
import { ApiResponse } from '@/lib/types';
import { format, startOfWeek, endOfWeek } from 'date-fns';

export const GET = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const { searchParams } = new URL(request.url);
  const summary = searchParams.get('summary');
  const period = (searchParams.get('period') as 'WEEK' | 'MONTH') || 'WEEK';

  if (summary) {
    const now = new Date();
    const start = period === 'WEEK' ? startOfWeek(now, { weekStartsOn: 1 }) : new Date(now.getFullYear(), now.getMonth(), 1);
    const end = period === 'WEEK' ? endOfWeek(now, { weekStartsOn: 1 }) : new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const data = await goalsSummary(
      user.id,
      period,
      format(start, 'yyyy-MM-dd'),
      format(end, 'yyyy-MM-dd')
    );
    return NextResponse.json<ApiResponse>({ success: true, data });
  }

  const data = await listGoals(user.id);
  return NextResponse.json<ApiResponse>({ success: true, data });
});

export const POST = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  const goal = await createGoal(user.id, body);
  return NextResponse.json<ApiResponse>({ success: true, data: goal });
});

export const PUT = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  const { id, ...rest } = body;
  const goal = await updateGoal(user.id, id, rest);
  return NextResponse.json<ApiResponse>({ success: true, data: goal });
});

export const DELETE = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  await deleteGoal(user.id, body.id);
  return NextResponse.json<ApiResponse>({ success: true });
});
