import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, createJwt, attachTokenCookie } from '@/lib/auth';
import { signupSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 422 });
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return NextResponse.json({ error: 'Email is already registered' }, { status: 409 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: passwordHash,
      role: 'MEMBER'
    }
  });

  const token = createJwt({ userId: user.id, role: user.role });
  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  response.headers.set('Set-Cookie', attachTokenCookie(token));
  return response;
}
