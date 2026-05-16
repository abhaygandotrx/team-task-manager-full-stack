import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTokenFromHeaders, verifyJwt } from '@/lib/auth';
import { taskUpdateSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function PUT(req: Request, context: any) {
  const { params } = context;
  const token = await getTokenFromHeaders();
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  const task = await prisma.task.findUnique({ where: { id: params.id } });
  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  const body = await req.json();
  const parsed = taskUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 422 });
  }

  if (payload.role === 'MEMBER') {
    if (task.assignedTo !== payload.userId) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const update = await prisma.task.update({
      where: { id: params.id },
      data: { status: parsed.data.status ?? task.status }
    });

    return NextResponse.json({ task: update });
  }

  const update = await prisma.task.update({
    where: { id: params.id },
    data: {
      title: parsed.data.title ?? task.title,
      description: parsed.data.description ?? task.description,
      status: parsed.data.status ?? task.status,
      priority: parsed.data.priority ?? task.priority,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : parsed.data.dueDate === null ? null : task.dueDate,
      assignedTo: parsed.data.assignedTo ?? task.assignedTo
    }
  });

  return NextResponse.json({ task: update });
}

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

  await prisma.task.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
