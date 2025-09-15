import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getMyRole, listMembers, removeMember } from '@/lib/utils/groups';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest, context: { params: { id: string } }) => {
  const user = (request as any).user;
  const groupId = context.params.id;
  // Anyone in the group can view members; otherwise forbid
  const role = await getMyRole(groupId, user.id);
  if (!role) return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
  const members = await listMembers(groupId);
  return NextResponse.json<ApiResponse>({ success: true, data: members });
});

export const DELETE = withAuth(async (request: NextRequest, context: { params: { id: string } }) => {
  const user = (request as any).user;
  const groupId = context.params.id;
  const body = await request.json();
  const { userId } = body as { userId: string };
  const role = await getMyRole(groupId, user.id);
  if (role !== 'OWNER') return NextResponse.json<ApiResponse>({ success: false, error: 'Only owner can remove members' }, { status: 403 });
  await removeMember(groupId, userId);
  return NextResponse.json<ApiResponse>({ success: true });
});
