import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, signToken } from '@/lib/auth';

function safeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: Request) {
  try {
    const { email = '', password = '' } = (await req.json()) as { email?: string; password?: string };
    const expectedEmail = (process.env.ADMIN_EMAIL || 'admin@expertlab.shop').trim().toLowerCase();
    const expectedPass = process.env.ADMIN_PASSWORD || '';

    if (!expectedPass || email.trim().toLowerCase() !== expectedEmail || !safeEquals(password, expectedPass)) {
      return NextResponse.json({ message: 'Invalid admin credentials.' }, { status: 401 });
    }

    const token = signToken({ email: expectedEmail, role: 'admin' }, 60 * 60 * 24 * 3);
    const res = NextResponse.json({ ok: true, email: expectedEmail });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 3,
    });
    return res;
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }
}
