import nodemailer from 'nodemailer';
import { getSettings } from './store';

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function wrapExpertLabEmailHtml(heading: string, bodyHtml: string, ctaLabel = '', ctaUrl = ''): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://expertlab.shop';
  const ctaBlock = ctaLabel && ctaUrl
    ? `<div style="margin:24px 0 8px;"><a href="${ctaUrl}" style="display:inline-block;padding:12px 26px;background:#067a02;color:#ffffff;text-decoration:none;border-radius:999px;font-weight:700;font-size:14px;font-family:Inter,Arial,sans-serif;">${ctaLabel}</a></div>`
    : '';

  return `<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
  <body style="margin:0;padding:0;background:#f3f7f4;font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;color:#0e1710;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f7f4;padding:28px 12px;">
  <tr><td align="center">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #d5e6d6;border-radius:18px;overflow:hidden;box-shadow:0 10px 28px rgba(6,24,10,0.06);">
    <tr><td style="background:linear-gradient(135deg,#061308 0%,#0f3518 100%);padding:26px 28px;border-bottom:2px solid #86efac;">
      <div style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(134,239,172,0.16);border:1px solid rgba(134,239,172,0.35);color:#86efac;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">Expert Lab &middot; Verified Archive</div>
      <h1 style="margin:0;color:#ffffff;font-size:22px;line-height:1.25;font-weight:800;">${heading}</h1>
    </td></tr>
    <tr><td style="padding:26px 28px;font-size:14.5px;line-height:1.65;color:#1e2920;">${bodyHtml}${ctaBlock}</td></tr>
    <tr><td style="background:#f7fbf7;padding:18px 28px;border-top:1px solid #e2efe3;font-size:12px;line-height:1.6;color:#58695c;">
      <strong style="color:#0e1710;">Expert Lab</strong> &mdash; Independent PCB Repair &amp; Diagnostic File Archive<br>
      <a href="${siteUrl}" style="color:#067a02;text-decoration:none;font-weight:600;">Catalog</a> &middot;
      <a href="${siteUrl}/my-account" style="color:#067a02;text-decoration:none;font-weight:600;">My Account</a> &middot;
      <a href="${siteUrl}/terms" style="color:#067a02;text-decoration:none;font-weight:600;">Terms</a> &middot;
      Support: <a href="mailto:dev.smartcare@gmail.com" style="color:#114b26;text-decoration:none;font-weight:600;">dev.smartcare@gmail.com</a>
    </td></tr>
  </table>
  </td></tr></table></body></html>`;
}

export async function sendBrandedEmail(to: string, subject: string, heading: string, bodyHtml: string, ctaLabel = '', ctaUrl = ''): Promise<boolean> {
  const settings = await getSettings();
  if (!settings.smtpHost || !settings.smtpUser || !settings.smtpPass) {
    return false;
  }
  try {
    const transporter = nodemailer.createTransport({
      host: settings.smtpHost,
      port: settings.smtpPort,
      secure: settings.smtpSecure === 'ssl',
      auth: {
        user: settings.smtpUser,
        pass: settings.smtpPass,
      },
    });
    await transporter.sendMail({
      from: `"Expert Lab" <${settings.smtpUser}>`,
      to,
      subject,
      html: wrapExpertLabEmailHtml(heading, bodyHtml, ctaLabel, ctaUrl),
    });
    return true;
  } catch {
    return false;
  }
}
