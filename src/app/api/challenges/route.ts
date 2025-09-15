import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { executeQuery } from '@/lib/db';
import { createChallenge } from '@/lib/utils/groups';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  // list challenges in groups where user is owner/member
  const rows = await executeQuery(
    `SELECT c.* FROM challenges c
     WHERE c.group_id IN (
       SELECT id FROM groups WHERE owner_user_id = ?
       UNION
       SELECT group_id FROM group_members WHERE user_id = ?
     )
     ORDER BY c.start_date DESC`,
    [user.id, user.id]
  ) as any[];
  return NextResponse.json<ApiResponse>({ success: true, data: rows });
});

export const POST = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  const { group_id, name, description, start_date, end_date, rules } = body as any;
  // ensure user belongs to the group (owner or member)
  const allowed = await executeQuery(
    `SELECT 1 FROM groups g WHERE g.id = ? AND (g.owner_user_id = ? OR EXISTS(SELECT 1 FROM group_members gm WHERE gm.group_id = g.id AND gm.user_id = ?)) LIMIT 1`,
    [group_id, user.id, user.id]
  ) as any[];
  if (!allowed.length) return NextResponse.json<ApiResponse>({ success: false, error: 'Not allowed' }, { status: 403 });

  const challenge = await createChallenge(group_id, { group_id, name, description, start_date, end_date, rules } as any);
  return NextResponse.json<ApiResponse>({ success: true, data: challenge });
});
