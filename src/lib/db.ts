import { neon } from '@neondatabase/serverless';

export function getDatabaseUrl(): string {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.STORAGE_DATABASE_URL ||
    process.env.STORAGE_POSTGRES_URL ||
    ''
  );
}

let schemaReadyPromise: Promise<void> | null = null;

export async function getDb() {
  const url = getDatabaseUrl();
  if (!url) return null;
  const sql = neon(url);

  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS el_users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at BIGINT NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS el_orders (
          id TEXT PRIMARY KEY,
          payment_id TEXT NOT NULL,
          razorpay_order_id TEXT NOT NULL,
          customer_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL DEFAULT '',
          coupon_code TEXT NOT NULL DEFAULT '',
          subtotal_inr INTEGER NOT NULL,
          discount_inr INTEGER NOT NULL DEFAULT 0,
          total_inr INTEGER NOT NULL,
          status TEXT NOT NULL DEFAULT 'completed',
          created_at BIGINT NOT NULL,
          expires_at BIGINT NOT NULL,
          items_json JSONB NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS el_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS el_catalog_custom (
          id TEXT PRIMARY KEY,
          item_json JSONB NOT NULL,
          deleted BOOLEAN NOT NULL DEFAULT FALSE,
          updated_at BIGINT NOT NULL
        )
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }

  await schemaReadyPromise;
  return sql;
}
