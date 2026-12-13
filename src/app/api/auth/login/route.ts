import { NextResponse } from 'next/server';
import { signToken, USER_COOKIE, verifyPassword } from '@/lib/auth';
import { findUserByEmail } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const { email = '', password = '' } = (await req.json()) as { email?: string; password?: string };
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ message: 'Invalid email or password.' }, { status: 401 });
    }
    const token = signToken({ userId: user.id, email: user.email, name: user.name, role: 'customer' });
    const res = NextResponse.json({ ok: true, user: { name: user.name, email: user.email } });
    res.cookies.set(USER_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }
}
