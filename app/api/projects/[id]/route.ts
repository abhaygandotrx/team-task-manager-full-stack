import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTokenFromHeaders, verifyJwt } from '@/lib/auth';
import { projectSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function GET(req: Request, context: any) {
  const { params } = context;
  const token = await getTokenFromHeaders();
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      tasks: { include: { assignee: true } },
      members: { include: { user: true } },
      creator: true,
      activityLogs: { include: { user: true }, orderBy: { createdAt: 'desc' } }
    }
  });

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const hasAccess = project.createdBy === payload.userId || project.members.some((member) => member.userId === payload.userId);
  if (!hasAccess) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  return NextResponse.json({ project });
}

export async function PUT(req: Request, context: any) {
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
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 422 });
  }

  const project = await prisma.project.update({
    where: { id: params.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description
    }
  });

  await prisma.activityLog.create({
    data: {
      action: `Updated project ${project.title}`,
      userId: payload.userId,
      projectId: params.id
    }
  });

  return NextResponse.json({ project });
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

  await prisma.project.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
