import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

function getDownloadSecret(): string {
  return process.env.SESSION_SECRET || 'expertlab-download-secret-2026';
}

export function generateDownloadUrl(orderId: string, firmwareId: string, fileIndex: number, expiresAt: number): string {
  const payload = `${orderId}|${firmwareId}|${fileIndex}|${expiresAt}`;
  const sig = crypto.createHmac('sha256', getDownloadSecret()).update(payload).digest('hex');
  const token = Buffer.from(`${payload}|${sig}`).toString('base64url');
  return `/api/download?token=${encodeURIComponent(token)}`;
}

export function verifyDownloadToken(token: string): {
  valid: boolean;
  expired?: boolean;
  orderId?: string;
  firmwareId?: string;
  fileIndex?: number;
  expiresAt?: number;
} {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf-8');
    const parts = decoded.split('|');
    if (parts.length !== 5) return { valid: false };
    const [orderId, firmwareId, idxStr, expStr, sig] = parts;
    const payload = `${orderId}|${firmwareId}|${idxStr}|${expStr}`;
    const expected = crypto.createHmac('sha256', getDownloadSecret()).update(payload).digest('hex');
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return { valid: false };
    }
    const expiresAt = Number(expStr);
    if (Math.floor(Date.now() / 1000) > expiresAt) {
      return { valid: false, expired: true };
    }
    return { valid: true, orderId, firmwareId, fileIndex: Number(idxStr), expiresAt };
  } catch {
    return { valid: false };
  }
}

export function resolveLocalFirmwareFile(firmwareId: string, fileIndex: number): string | null {
  const base = path.join(process.cwd(), 'storage', 'el-firmware');
  const manifestPath = path.join(base, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return null;
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as Record<string, string>;
    const rel = manifest[`${firmwareId}|${fileIndex}`];
    if (!rel) return null;
    const baseResolved = path.resolve(base);
    const full = path.resolve(baseResolved, rel);
    if (!full.startsWith(baseResolved + path.sep)) return null;
    return fs.existsSync(full) ? full : null;
  } catch {
    return null;
  }
}
