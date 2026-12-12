import fs from 'fs';
import path from 'path';
import type { FirmwareItem } from './types';

const CATALOG_PATH = path.join(process.cwd(), 'data', 'catalog.json');

export function normalizeFirmwareUrls(items: FirmwareItem[]): FirmwareItem[] {
  return items.map((item) => ({
    ...item,
    url: `/firmware/${item.brandSlug}/${item.slug}`,
  }));
}

export function getCatalogItems(): FirmwareItem[] {
  if (!fs.existsSync(CATALOG_PATH)) return [];
  const raw = fs.readFileSync(CATALOG_PATH, 'utf-8');
  const parsed = JSON.parse(raw) as FirmwareItem[];
  return normalizeFirmwareUrls(parsed);
}

export function saveCatalogItems(items: FirmwareItem[]): void {
  fs.mkdirSync(path.dirname(CATALOG_PATH), { recursive: true });
  fs.writeFileSync(CATALOG_PATH, JSON.stringify(items, null, 2), 'utf-8');
}

export function getFirmwareByKey(keyOrSlug: string): FirmwareItem | null {
  const items = getCatalogItems();
  return items.find((i) => i.id === keyOrSlug || i.slug === keyOrSlug) ?? null;
}

export function getRelatedFirmware(item: FirmwareItem, limit = 4): FirmwareItem[] {
  const all = getCatalogItems();
  const primary = all.filter((c) => c.id !== item.id && (c.brand === item.brand || c.mcu === item.mcu));
  if (primary.length >= limit) return primary.slice(0, limit);
  const secondary = all.filter((c) => c.id !== item.id && c.catSlug === item.catSlug && !primary.some((p) => p.id === c.id));
  return [...primary, ...secondary].slice(0, limit);
}
