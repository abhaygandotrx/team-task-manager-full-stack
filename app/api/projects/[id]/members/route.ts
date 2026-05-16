import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTokenFromHeaders, verifyJwt } from '@/lib/auth';
import { addMemberSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function POST(req: Request, context: any) {
  const { params } = context;
  const token = await getTokenFromHeaders();
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  if (payload.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = addMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 422 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return NextResponse.json({ error: 'Member not found' }, { status: 404 });
  }

  const membership = await prisma.projectMember.upsert({
    where: { userId_projectId: { userId: user.id, projectId: params.id } },
    update: { role: parsed.data.role },
    create: { userId: user.id, projectId: params.id, role: parsed.data.role }
  });

  await prisma.activityLog.create({
    data: {
      action: `Added ${user.name} to project`,
      userId: payload.userId,
      projectId: params.id
    }
  });

  return NextResponse.json({ member: membership }, { status: 201 });
}
