import crypto from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE = 'el_admin_session';
export const USER_COOKIE = 'el_user_session';

function getSecret(): string {
  return process.env.SESSION_SECRET || 'expertlab-dev-fallback-secret-change-me';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
}

export function signToken(payload: Record<string, unknown>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const data = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const encoded = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyToken<T extends Record<string, unknown>>(token: string | undefined): T | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as T & { exp?: number };
    if (parsed.exp && Math.floor(Date.now() / 1000) > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string; role: 'admin' } | null> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;
  const payload = verifyToken<{ email: string; role: string }>(token);
  if (!payload || payload.role !== 'admin') return null;
  return { email: payload.email, role: 'admin' };
}

export async function getUserSession(): Promise<{ userId: string; email: string; name: string } | null> {
  const jar = await cookies();
  const token = jar.get(USER_COOKIE)?.value;
  const payload = verifyToken<{ userId: string; email: string; name: string; role: string }>(token);
  if (!payload || payload.role !== 'customer') return null;
  return { userId: payload.userId, email: payload.email, name: payload.name };
}
