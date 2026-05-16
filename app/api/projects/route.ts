import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTokenFromHeaders, verifyJwt } from '@/lib/auth';
import { projectSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const token = await getTokenFromHeaders();
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  const projects = await prisma.project.findMany({
    where: {
      OR: [
        { createdBy: payload.userId },
        { members: { some: { userId: payload.userId } } }
      ]
    },
    include: {
      tasks: true,
      members: { include: { user: true } },
      activityLogs: { include: { user: true }, orderBy: { createdAt: 'desc' } }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (payload.role === 'ADMIN') {
    return NextResponse.json({ projects });
  }

  return NextResponse.json({ projects });
}

export async function POST(req: Request) {
  const token = await getTokenFromHeaders();
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  if (payload.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 422 });
  }

  const project = await prisma.project.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      createdBy: payload.userId,
      members: { create: { userId: payload.userId, role: 'ADMIN' } }
    }
  });

  await prisma.activityLog.create({
    data: {
      action: `Created project ${project.title}`,
      userId: payload.userId,
      projectId: project.id
    }
  });

  return NextResponse.json({ project }, { status: 201 });
}
