import { NextResponse } from 'next/server';
import { hashPassword, signToken, verifyToken } from '@/lib/auth';
import { escapeHtml, sendBrandedEmail } from '@/lib/email';
import { findUserByEmail, updateUserPassword } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: 'request' | 'confirm';
      email?: string;
      token?: string;
      password?: string;
    };

    if (body.action === 'request') {
      const email = (body.email || '').trim().toLowerCase();
      if (!email) {
        return NextResponse.json({ message: 'Please enter your email address.' }, { status: 400 });
      }
      const user = await findUserByEmail(email);
      if (user) {
        const token = signToken({ email: user.email, role: 'reset' }, 60 * 15);
        const reqOrigin = req.headers.get('origin') || new URL(req.url).origin;
        const siteUrl = reqOrigin || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
        const resetUrl = `${siteUrl}/my-account?mode=reset&token=${encodeURIComponent(token)}`;
        const sent = await sendBrandedEmail(
          user.email,
          'Reset Your Expert Lab Password',
          'Password Reset Request',
          `<p>Hi <strong>${escapeHtml(user.name)}</strong>,</p><p>Click the button below to set a new password for your Expert Lab account. This link expires in <strong>15 minutes</strong>.</p>`,
          'Reset Password',
          resetUrl
        );
        if (!sent) {
          return NextResponse.json(
            { message: 'Could not send reset email right now. Please check SMTP configuration.' },
            { status: 500 }
          );
        }
      }
      return NextResponse.json({
        ok: true,
        message: 'If an account exists for that email, a password reset link has been sent.',
      });
    }

    if (body.action === 'confirm') {
      const token = (body.token || '').trim();
      const password = body.password || '';
      if (!token || password.length < 6) {
        return NextResponse.json({ message: 'Valid reset token and password (min 6 chars) required.' }, { status: 400 });
      }
      const payload = verifyToken<{ email: string; role: string }>(token);
      if (!payload || payload.role !== 'reset' || !payload.email) {
        return NextResponse.json({ message: 'Reset link is invalid or expired.' }, { status: 400 });
      }
      const updated = await updateUserPassword(payload.email, hashPassword(password));
      if (!updated) {
        return NextResponse.json({ message: 'Account not found.' }, { status: 404 });
      }
      return NextResponse.json({ ok: true, message: 'Password updated! You can now sign in.' });
    }

    return NextResponse.json({ message: 'Invalid action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ message: 'Failed to process password reset.' }, { status: 500 });
  }
}
