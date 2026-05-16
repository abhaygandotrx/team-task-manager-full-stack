import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTokenFromHeaders, verifyJwt } from '@/lib/auth';
import { taskSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const token = await getTokenFromHeaders();
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  const url = new URL(req.url);
  const projectId = url.searchParams.get('projectId');
  const status = url.searchParams.get('status');
  const search = url.searchParams.get('search');

  const baseFilter = payload.role === 'ADMIN'
    ? {}
    : {
      OR: [
        { assignedTo: payload.userId },
        { project: { members: { some: { userId: payload.userId } } } }
      ]
    };

  const tasks = await prisma.task.findMany({
    where: {
      ...baseFilter,
      projectId: projectId || undefined,
      status: status || undefined,
      title: search ? { contains: search } : undefined
    },
    include: {
      assignee: true,
      project: true,
      creator: true
    },
    orderBy: { createdAt: 'desc' }
  });

  return NextResponse.json({ tasks });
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
  const parsed = taskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 422 });
  }

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      status: parsed.data.status,
      priority: parsed.data.priority,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      assignedTo: parsed.data.assignedTo || null,
      projectId: parsed.data.projectId,
      createdBy: payload.userId
    }
  });

  await prisma.activityLog.create({
    data: {
      action: `Created task ${task.title}`,
      userId: payload.userId,
      projectId: parsed.data.projectId
    }
  });

  return NextResponse.json({ task }, { status: 201 });
}
