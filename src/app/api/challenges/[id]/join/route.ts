import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { executeQuery } from '@/lib/db';
import { ApiResponse } from '@/lib/types';

export const POST = withAuth(async (request: NextRequest, context: { params: { id: string } }) => {
  const user = (request as any).user;
  const challengeId = context.params.id;

  // find challenge and group
  const chRows = await executeQuery('SELECT id, group_id FROM challenges WHERE id = ? LIMIT 1', [challengeId]) as any[];
  if (!chRows.length) return NextResponse.json<ApiResponse>({ success: false, error: 'Challenge not found' }, { status: 404 });
  const groupId = chRows[0].group_id as string;

  // check membership or owner
  const allowedRows = await executeQuery(
    `SELECT 1 FROM groups g WHERE g.id = ? AND (g.owner_user_id = ? OR EXISTS(SELECT 1 FROM group_members gm WHERE gm.group_id = g.id AND gm.user_id = ?)) LIMIT 1`,
    [groupId, user.id, user.id]
  ) as any[];
  if (!allowedRows.length) return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });

  await executeQuery('INSERT IGNORE INTO challenge_participants (challenge_id, user_id) VALUES (?, ?)', [challengeId, user.id]);
  return NextResponse.json<ApiResponse>({ success: true });
});
