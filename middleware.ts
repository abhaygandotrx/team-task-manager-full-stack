import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getTokenFromRequest, verifyJwt } from './lib/auth';

const publicPaths = ['/', '/login', '/signup', '/api/auth/login', '/api/auth/signup', '/api/auth/logout', '/api/auth/me'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon.ico')) {
    return NextResponse.next();
  }

  const token = getTokenFromRequest(req);

  if (publicPaths.some((path) => pathname === path || pathname.startsWith(path))) {
    if (token) {
      try {
        verifyJwt(token);
        if (pathname === '/' || pathname === '/login' || pathname === '/signup') {
          return NextResponse.redirect(new URL('/dashboard', req.url));
        }
      } catch {
        return NextResponse.next();
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  try {
    verifyJwt(token);
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/login', req.url));
  }
}
