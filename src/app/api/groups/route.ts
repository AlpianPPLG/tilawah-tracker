import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { listGroups, createGroup, addMember } from '@/lib/utils/groups';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const data = await listGroups(user.id);
  return NextResponse.json<ApiResponse>({ success: true, data });
});

export const POST = withAuth(async (request: NextRequest) => {
  const user = (request as any).user;
  const body = await request.json();
  const { name, inviteUserId } = body as { name: string; inviteUserId?: string };
  const group = await createGroup(user.id, name);
  if (inviteUserId) await addMember(group.id, inviteUserId);
  return NextResponse.json<ApiResponse>({ success: true, data: group });
});
