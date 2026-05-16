import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { comparePassword, createJwt, attachTokenCookie } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().formErrors.join(', ') }, { status: 422 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const validPassword = await comparePassword(parsed.data.password, user.password);
  if (!validPassword) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const token = createJwt({ userId: user.id, role: user.role });
  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  response.headers.set('Set-Cookie', attachTokenCookie(token));
  return response;
}
