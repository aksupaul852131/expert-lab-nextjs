import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { hashPassword, signToken, USER_COOKIE } from '@/lib/auth';
import { sendBrandedEmail } from '@/lib/email';
import { addUser, findUserByEmail } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const { name = '', email = '', password = '' } = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim() || cleanEmail.split('@')[0];
    if (!cleanEmail || password.length < 6) {
      return NextResponse.json({ message: 'Valid email and password (min 6 chars) required.' }, { status: 400 });
    }
    if (await findUserByEmail(cleanEmail)) {
      return NextResponse.json({ message: 'An account with this email already exists.' }, { status: 409 });
    }
    const user = {
      id: crypto.randomUUID(),
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      createdAt: Math.floor(Date.now() / 1000),
    };
    await addUser(user);

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://expertlab.shop';
    await sendBrandedEmail(
      user.email,
      'Welcome to Expert Lab',
      'Your Expert Lab Account is Ready',
      `<p>Hi <strong>${user.name}</strong>,</p><p>Your technician account has been created. You can now view orders and access 24-hour archive download links anytime.</p>`,
      'Open My Account',
      `${siteUrl}/my-account`
    );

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
    return NextResponse.json({ message: 'Registration failed.' }, { status: 500 });
  }
}
