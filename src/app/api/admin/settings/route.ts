import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { sendBrandedEmail } from '@/lib/email';
import { getSettings, saveSettings } from '@/lib/store';

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await req.json()) as Record<string, unknown>;
    if (body.action === 'test_email') {
      const to = String(body.testTo || admin.email);
      const ok = await sendBrandedEmail(
        to,
        'Expert Lab Admin — SMTP Test',
        'SMTP Configuration Verified',
        `<p>Your Expert Lab Next.js Admin Panel SMTP settings are working properly.</p>`,
        'Open Admin Panel',
        `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/admin`
      );
      return NextResponse.json({ ok, message: ok ? `Test email sent to ${to}` : 'SMTP delivery failed. Check credentials.' });
    }

    const current = await getSettings();
    const updated = await saveSettings({
      razorpayKeyId: String(body.razorpayKeyId ?? current.razorpayKeyId),
      razorpayKeySecret:
        body.razorpayKeySecret && body.razorpayKeySecret !== '••••••••'
          ? String(body.razorpayKeySecret)
          : current.razorpayKeySecret,
      smtpHost: String(body.smtpHost ?? current.smtpHost),
      smtpPort: Number(body.smtpPort ?? current.smtpPort),
      smtpSecure: body.smtpSecure === 'ssl' ? 'ssl' : 'tls',
      smtpUser: String(body.smtpUser ?? current.smtpUser),
      smtpPass:
        body.smtpPass && body.smtpPass !== '••••••••'
          ? String(body.smtpPass)
          : current.smtpPass,
    });

    return NextResponse.json({ ok: true, smtpUser: updated.smtpUser });
  } catch {
    return NextResponse.json({ message: 'Failed to save settings.' }, { status: 500 });
  }
}
