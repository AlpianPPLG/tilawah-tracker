import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { findUserIdByEmail, addMemberWithRole, getMyRole } from '@/lib/utils/groups';
import { ApiResponse } from '@/lib/types';

export const POST = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { groupId, email } = body as { groupId: string; email: string };

    const role = await getMyRole(groupId, user.id);
    if (role !== 'OWNER' && role !== 'ADMIN') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const uid = await findUserIdByEmail(email);
    if (!uid) return NextResponse.json<ApiResponse>({ success: false, error: 'User not found' }, { status: 404 });

    await addMemberWithRole(groupId, uid, 'MEMBER');
    return NextResponse.json<ApiResponse>({ success: true });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to invite user' }, { status: 500 });
  }
});
