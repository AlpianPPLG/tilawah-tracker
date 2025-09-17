import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { executeQuery } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest, context: { params: { id: string } }) => {
  const user = (request as any).user;
  const id = context.params.id;
  const rows = await executeQuery(
    `SELECT c.*, g.name as group_name
     FROM challenges c
     JOIN groups g ON g.id = c.group_id
     WHERE c.id = ? LIMIT 1`,
    [id]
  ) as any[];
  if (!rows.length) return NextResponse.json<ApiResponse>({ success: false, error: 'Not found' }, { status: 404 });
  const challenge = rows[0];
  const joinedRows = await executeQuery('SELECT 1 FROM challenge_participants WHERE challenge_id = ? AND user_id = ? LIMIT 1', [id, user.id]) as any[];
  const participants = await executeQuery('SELECT COUNT(*) as cnt FROM challenge_participants WHERE challenge_id = ?', [id]) as any[];
  return NextResponse.json<ApiResponse>({ success: true, data: { challenge, joined: joinedRows.length > 0, participants: participants[0]?.cnt || 0 } });
});
