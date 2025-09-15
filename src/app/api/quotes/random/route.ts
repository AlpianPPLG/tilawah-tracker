import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { executeQuery } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (_request: NextRequest) => {
  try {
    const rows = await executeQuery('SELECT * FROM quotes ORDER BY RAND() LIMIT 1', []) as any[];
    return NextResponse.json<ApiResponse>({ success: true, data: rows[0] || null });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to load quote' }, { status: 500 });
  }
});
