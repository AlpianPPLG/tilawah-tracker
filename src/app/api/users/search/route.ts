import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { executeQuery } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 2) return NextResponse.json<ApiResponse>({ success: true, data: [] });
  const like = `%${q}%`;
  const rows = await executeQuery('SELECT id, name, email FROM users WHERE email LIKE ? ORDER BY email ASC LIMIT 10', [like]) as any[];
  return NextResponse.json<ApiResponse>({ success: true, data: rows });
});
