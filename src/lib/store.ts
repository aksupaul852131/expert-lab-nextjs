import fs from 'fs';
import path from 'path';
import type { OrderRecord, SiteSettings, UserRecord } from './types';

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

export function getOrders(): OrderRecord[] {
  return readJson<OrderRecord[]>(ORDERS_FILE, []);
}

export function addOrder(order: OrderRecord): void {
  const orders = getOrders();
  orders.unshift(order);
  writeJson(ORDERS_FILE, orders);
}

export function getOrdersByEmail(email: string): OrderRecord[] {
  const normalized = email.trim().toLowerCase();
  return getOrders().filter((o) => o.email.toLowerCase() === normalized);
}

export function getUsers(): UserRecord[] {
  return readJson<UserRecord[]>(USERS_FILE, []);
}

export function findUserByEmail(email: string): UserRecord | null {
  const normalized = email.trim().toLowerCase();
  return getUsers().find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export function addUser(user: UserRecord): void {
  const users = getUsers();
  users.push(user);
  writeJson(USERS_FILE, users);
}

export function getSettings(): SiteSettings {
  const saved = readJson<Partial<SiteSettings>>(SETTINGS_FILE, {});
  return {
    razorpayKeyId: saved.razorpayKeyId ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? '',
    razorpayKeySecret: saved.razorpayKeySecret ?? process.env.RAZORPAY_KEY_SECRET ?? '',
    smtpHost: saved.smtpHost ?? process.env.SMTP_HOST ?? 'smtp.gmail.com',
    smtpPort: Number(saved.smtpPort ?? process.env.SMTP_PORT ?? 587),
    smtpSecure: (saved.smtpSecure ?? (process.env.SMTP_SECURE as 'tls' | 'ssl') ?? 'tls'),
    smtpUser: saved.smtpUser ?? process.env.SMTP_USER ?? '',
    smtpPass: saved.smtpPass ?? process.env.SMTP_PASS ?? '',
  };
}

export function saveSettings(next: Partial<SiteSettings>): SiteSettings {
  const merged = { ...getSettings(), ...next };
  writeJson(SETTINGS_FILE, merged);
  return merged;
}
