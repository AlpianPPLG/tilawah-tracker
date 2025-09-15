import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { listGroups, createGroup, addMember, findUserIdByEmail, addMemberWithRole, getMyRole, updateGroupName, deleteGroup } from '@/lib/utils/groups';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const data = await listGroups(user.id);
  return NextResponse.json<ApiResponse>({ success: true, data });
});

export const PUT = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  const { id, name } = body as { id: string; name: string };
  const role = await getMyRole(id, user.id);
  if (role !== 'OWNER' && role !== 'ADMIN') return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
  await updateGroupName(id, name);
  return NextResponse.json<ApiResponse>({ success: true });
});

export const DELETE = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  const { id } = body as { id: string };
  const role = await getMyRole(id, user.id);
  if (role !== 'OWNER') return NextResponse.json<ApiResponse>({ success: false, error: 'Only owner can delete group' }, { status: 403 });
  await deleteGroup(id);
  return NextResponse.json<ApiResponse>({ success: true });
});

export const POST = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  const { name, inviteUserId, inviteEmail } = body as { name: string; inviteUserId?: string; inviteEmail?: string };
  const group = await createGroup(user.id, name);
  if (inviteUserId) await addMember(group.id, inviteUserId);
  if (inviteEmail) {
    const uid = await findUserIdByEmail(inviteEmail);
    if (uid) await addMemberWithRole(group.id, uid, 'MEMBER');
  }
  return NextResponse.json<ApiResponse>({ success: true, data: group });
});
