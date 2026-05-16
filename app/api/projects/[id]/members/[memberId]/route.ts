import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTokenFromHeaders, verifyJwt } from '@/lib/auth';

export const runtime = 'nodejs';

export async function DELETE(req: Request, context: any) {
  const { params } = context;
  const token = await getTokenFromHeaders();
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  if (payload.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  await prisma.projectMember.delete({ where: { id: params.memberId } });
  await prisma.activityLog.create({
    data: {
      action: 'Removed a member from the project',
      userId: payload.userId,
      projectId: params.id
    }
  });

  return NextResponse.json({ success: true });
}
