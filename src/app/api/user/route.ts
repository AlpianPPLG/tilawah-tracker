import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from '@/lib/middleware';
import { getUserById, updateUser, deleteUser } from '@/lib/auth';
import { ApiResponse } from '@/lib/types';

export const GET = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const data = await getUserById(user.id);
    return NextResponse.json<ApiResponse>({ success: true, data: data && { id: data.id, name: data.name, email: data.email } });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to load profile' }, { status: 500 });
  }
});

export const PUT = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const body = await request.json();
    const { name, email, password } = body as { name?: string; email?: string; password?: string };

    const updated = await updateUser(user.id, { name, email, password });
    if (!updated) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Profile update failed' }, { status: 500 });
    }

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { id: updated.id, name: updated.name, email: updated.email },
    });
  } catch (error: any) {
    const msg = error?.message || 'Profile update failed';
    return NextResponse.json<ApiResponse>({ success: false, error: msg }, { status: 500 });
  }
});

export const DELETE = withAuth(async (request: NextRequest) => {
  try {
    const user = (request as any).user;
    const ok = await deleteUser(user.id);
    if (!ok) return NextResponse.json<ApiResponse>({ success: false, error: 'Account deletion failed' }, { status: 500 });
    return NextResponse.json<ApiResponse>({ success: true });
  } catch (error) {
    return NextResponse.json<ApiResponse>({ success: false, error: 'Account deletion failed' }, { status: 500 });
  }
});
