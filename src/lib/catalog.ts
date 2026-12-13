import fs from 'fs';
import path from 'path';
import { getDb } from './db';
import type { FirmwareItem } from './types';

const CATALOG_PATH = path.join(process.cwd(), 'data', 'catalog.json');

export function normalizeFirmwareUrls(items: FirmwareItem[]): FirmwareItem[] {
  return items.map((item) => ({
    ...item,
    url: `/firmware/${item.brandSlug}/${item.slug}`,
  }));
}

export function stripPrivateFileUrls(items: FirmwareItem[]): FirmwareItem[] {
  return items.map((item) => ({
    ...item,
    filesIncluded: (item.filesIncluded || []).map((f) => ({ label: f.label, name: f.name, url: '' })),
  }));
}

export async function getPublicCatalogItemsAsync(): Promise<FirmwareItem[]> {
  return stripPrivateFileUrls(await getCatalogItemsAsync());
}

export function getStaticCatalogItems(): FirmwareItem[] {
  if (!fs.existsSync(CATALOG_PATH)) return [];
  const raw = fs.readFileSync(CATALOG_PATH, 'utf-8');
  return normalizeFirmwareUrls(JSON.parse(raw) as FirmwareItem[]);
}

export async function getCatalogItemsAsync(): Promise<FirmwareItem[]> {
  const base = getStaticCatalogItems();
  const sql = await getDb();
  if (!sql) return base;

  try {
    const rows = await sql`SELECT id, item_json, deleted FROM el_catalog_custom`;
    const deletedIds = new Set<string>();
    const customItems: FirmwareItem[] = [];
    for (const r of rows as Array<{ id: string; item_json: FirmwareItem; deleted: boolean }>) {
      if (r.deleted) {
        deletedIds.add(r.id);
      } else if (r.item_json) {
        customItems.push(r.item_json);
      }
    }
    const merged = [...customItems, ...base.filter((b) => !deletedIds.has(b.id) && !customItems.some((c) => c.id === b.id))];
    return normalizeFirmwareUrls(merged);
  } catch {
    return base;
  }
}

export function getCatalogItems(): FirmwareItem[] {
  return getStaticCatalogItems();
}

export async function addCatalogItem(item: FirmwareItem): Promise<void> {
  const sql = await getDb();
  if (sql) {
    await sql`
      INSERT INTO el_catalog_custom (id, item_json, deleted, updated_at)
      VALUES (${item.id}, ${JSON.stringify(item)}::jsonb, FALSE, ${Date.now()})
      ON CONFLICT (id) DO UPDATE SET item_json = EXCLUDED.item_json, deleted = FALSE, updated_at = EXCLUDED.updated_at
    `;
    return;
  }
  const items = getStaticCatalogItems();
  items.unshift(item);
  fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });
  fs.writeFileSync(CATALOG_PATH, JSON.stringify(items, null, 2), 'utf-8');
}

export async function deleteCatalogItem(id: string): Promise<void> {
  const sql = await getDb();
  if (sql) {
    await sql`
      INSERT INTO el_catalog_custom (id, item_json, deleted, updated_at)
      VALUES (${id}, '{}'::jsonb, TRUE, ${Date.now()})
      ON CONFLICT (id) DO UPDATE SET deleted = TRUE, updated_at = EXCLUDED.updated_at
    `;
    return;
  }
  const items = getStaticCatalogItems().filter((c) => c.id !== id);
  fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });
  fs.writeFileSync(CATALOG_PATH, JSON.stringify(items, null, 2), 'utf-8');
}

export function getFirmwareByKey(keyOrSlug: string): FirmwareItem | null {
  const items = getStaticCatalogItems();
  return items.find((i) => i.id === keyOrSlug || i.slug === keyOrSlug) ?? null;
}

export async function getFirmwareByKeyAsync(keyOrSlug: string): Promise<FirmwareItem | null> {
  const items = await getCatalogItemsAsync();
  return items.find((i) => i.id === keyOrSlug || i.slug === keyOrSlug) ?? null;
}

export function getRelatedFirmware(item: FirmwareItem, limit = 4): FirmwareItem[] {
  const all = getStaticCatalogItems();
  const primary = all.filter((c) => c.id !== item.id && (c.brand === item.brand || c.mcu === item.mcu));
  if (primary.length >= limit) return primary.slice(0, limit);
  const secondary = all.filter((c) => c.id !== item.id && c.catSlug === item.catSlug && !primary.some((p) => p.id === c.id));
  return [...primary, ...secondary].slice(0, limit);
}
