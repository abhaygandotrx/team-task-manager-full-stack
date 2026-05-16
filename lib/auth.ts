import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const COOKIE_NAME = 'team-task-token';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

export const hashPassword = async (password: string) => {
  return bcrypt.hash(password, 12);
};

export const comparePassword = async (password: string, hash: string) => {
  return bcrypt.compare(password, hash);
};

export const createJwt = (payload: { userId: string; role: string }) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

export const verifyJwt = (token: string) => {
  return jwt.verify(token, JWT_SECRET) as { userId: string; role: string };
};

export const attachTokenCookie = (token: string) => {
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}`;
};

export const clearTokenCookie = () => {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
};

export const getTokenFromRequest = (req: NextRequest) => {
  const cookie = req.cookies.get(COOKIE_NAME);
  return cookie?.value || null;
};

export const getTokenFromHeaders = async () => {
  const cookie = (await cookies()).get(COOKIE_NAME);
  return cookie?.value || null;
};
