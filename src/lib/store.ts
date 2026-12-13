import fs from 'fs';
import path from 'path';
import { getDb } from './db';
import type { OrderItemRecord, OrderRecord, SiteSettings, UserRecord } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

function readJson<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
  } catch {
    return fallback;
  }
}

function writeJson(file: string, data: unknown): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
}

function mapOrderRow(r: Record<string, unknown>): OrderRecord {
  return {
    id: String(r.id),
    paymentId: String(r.payment_id),
    razorpayOrderId: String(r.razorpay_order_id),
    customerName: String(r.customer_name),
    email: String(r.email),
    phone: String(r.phone || ''),
    couponCode: String(r.coupon_code || ''),
    subtotalInr: Number(r.subtotal_inr),
    discountInr: Number(r.discount_inr || 0),
    totalInr: Number(r.total_inr),
    status: (r.status as OrderRecord['status']) || 'completed',
    createdAt: Number(r.created_at),
    expiresAt: Number(r.expires_at),
    items: (Array.isArray(r.items_json) ? r.items_json : []) as OrderItemRecord[],
  };
}

export async function getOrders(): Promise<OrderRecord[]> {
  const sql = await getDb();
  if (sql) {
    const rows = await sql`SELECT * FROM el_orders ORDER BY created_at DESC LIMIT 100`;
    return rows.map((r) => mapOrderRow(r as Record<string, unknown>));
  }
  return readJson<OrderRecord[]>(ORDERS_FILE, []);
}

export async function addOrder(order: OrderRecord): Promise<void> {
  const sql = await getDb();
  if (sql) {
    await sql`
      INSERT INTO el_orders (
        id, payment_id, razorpay_order_id, customer_name, email, phone,
        coupon_code, subtotal_inr, discount_inr, total_inr, status,
        created_at, expires_at, items_json
      ) VALUES (
        ${order.id}, ${order.paymentId}, ${order.razorpayOrderId}, ${order.customerName},
        ${order.email}, ${order.phone}, ${order.couponCode}, ${order.subtotalInr},
        ${order.discountInr}, ${order.totalInr}, ${order.status},
        ${order.createdAt}, ${order.expiresAt}, ${JSON.stringify(order.items)}::jsonb
      )
      ON CONFLICT (id) DO NOTHING
    `;
    return;
  }
  const orders = readJson<OrderRecord[]>(ORDERS_FILE, []);
  orders.unshift(order);
  writeJson(ORDERS_FILE, orders);
}

export async function getOrdersByEmail(email: string): Promise<OrderRecord[]> {
  const normalized = email.trim().toLowerCase();
  const sql = await getDb();
  if (sql) {
    const rows = await sql`SELECT * FROM el_orders WHERE LOWER(email) = ${normalized} ORDER BY created_at DESC LIMIT 50`;
    return rows.map((r) => mapOrderRow(r as Record<string, unknown>));
  }
  return readJson<OrderRecord[]>(ORDERS_FILE, []).filter((o) => o.email.toLowerCase() === normalized);
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  const sql = await getDb();
  if (sql) {
    const rows = await sql`SELECT * FROM el_users WHERE LOWER(email) = ${normalized} LIMIT 1`;
    if (!rows.length) return null;
    const u = rows[0] as Record<string, unknown>;
    return {
      id: String(u.id),
      name: String(u.name),
      email: String(u.email),
      passwordHash: String(u.password_hash),
      createdAt: Number(u.created_at),
    };
  }
  return readJson<UserRecord[]>(USERS_FILE, []).find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function addUser(user: UserRecord): Promise<void> {
  const sql = await getDb();
  if (sql) {
    await sql`
      INSERT INTO el_users (id, name, email, password_hash, created_at)
      VALUES (${user.id}, ${user.name}, ${user.email}, ${user.passwordHash}, ${user.createdAt})
    `;
    return;
  }
  const users = readJson<UserRecord[]>(USERS_FILE, []);
  users.push(user);
  writeJson(USERS_FILE, users);
}

export async function updateUserPassword(email: string, passwordHash: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const sql = await getDb();
  if (sql) {
    const rows = await sql`
      UPDATE el_users SET password_hash = ${passwordHash}
      WHERE LOWER(email) = ${normalized}
      RETURNING id
    `;
    return rows.length > 0;
  }
  const users = readJson<UserRecord[]>(USERS_FILE, []);
  const idx = users.findIndex((u) => u.email.toLowerCase() === normalized);
  if (idx === -1) return false;
  users[idx].passwordHash = passwordHash;
  writeJson(USERS_FILE, users);
  return true;
}

export async function getSettings(): Promise<SiteSettings> {
  const defaults: SiteSettings = {
    razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? '',
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? '',
    smtpHost: process.env.SMTP_HOST ?? 'smtp.gmail.com',
    smtpPort: Number(process.env.SMTP_PORT ?? 587),
    smtpSecure: (process.env.SMTP_SECURE as 'tls' | 'ssl') ?? 'tls',
    smtpUser: process.env.SMTP_USER ?? '',
    smtpPass: process.env.SMTP_PASS ?? '',
  };

  const sql = await getDb();
  if (sql) {
    const rows = await sql`SELECT key, value FROM el_settings`;
    const map: Record<string, string> = {};
    for (const r of rows as Array<{ key: string; value: string }>) {
      map[r.key] = r.value;
    }
    return {
      razorpayKeyId: map.razorpayKeyId ?? defaults.razorpayKeyId,
      razorpayKeySecret: map.razorpayKeySecret ?? defaults.razorpayKeySecret,
      smtpHost: map.smtpHost ?? defaults.smtpHost,
      smtpPort: Number(map.smtpPort ?? defaults.smtpPort),
      smtpSecure: (map.smtpSecure as 'tls' | 'ssl') ?? defaults.smtpSecure,
      smtpUser: map.smtpUser ?? defaults.smtpUser,
      smtpPass: map.smtpPass ?? defaults.smtpPass,
    };
  }

  const saved = readJson<Partial<SiteSettings>>(SETTINGS_FILE, {});
  return { ...defaults, ...saved };
}

export async function saveSettings(next: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSettings();
  const merged = { ...current, ...next };
  const sql = await getDb();
  if (sql) {
    const entries: Array<[string, string]> = [
      ['razorpayKeyId', merged.razorpayKeyId],
      ['razorpayKeySecret', merged.razorpayKeySecret],
      ['smtpHost', merged.smtpHost],
      ['smtpPort', String(merged.smtpPort)],
      ['smtpSecure', merged.smtpSecure],
      ['smtpUser', merged.smtpUser],
      ['smtpPass', merged.smtpPass],
    ];
    for (const [k, v] of entries) {
      await sql`
        INSERT INTO el_settings (key, value) VALUES (${k}, ${v})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
      `;
    }
    return merged;
  }

  writeJson(SETTINGS_FILE, merged);
  return merged;
}
