import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getCatalogItems, saveCatalogItems } from '@/lib/catalog';
import type { FirmwareItem } from '@/lib/types';

function slugify(input: string): string {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 72) || 'item';
}

export async function POST(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = (await req.json()) as {
      brand?: string;
      title?: string;
      mcu?: string;
      family?: string;
      catSlug?: 'mcu-data' | 'eeprom-data';
      priceInr?: number;
      fileFormat?: string;
      fileName?: string;
    };

    const brand = (body.brand || 'INVERTER PCB').trim().toUpperCase();
    const title = (body.title || '').trim().toUpperCase();
    const mcu = (body.mcu || '24C04').trim().toUpperCase();
    if (!title) return NextResponse.json({ message: 'Title is required.' }, { status: 400 });

    const id = crypto.randomUUID();
    const brandSlug = slugify(brand);
    const slug = `${slugify(`${title}-${mcu}`)}-${id.slice(0, 8)}`;
    const catSlug = body.catSlug === 'mcu-data' ? 'mcu-data' : 'eeprom-data';
    const ext = (body.fileFormat || 'BIN').trim().toUpperCase();
    const fileName = (body.fileName || `EL_${brandSlug.toUpperCase()}_${slugify(title).toUpperCase()}_${mcu}_${catSlug === 'mcu-data' ? 'FLASH' : 'EEPROM'}.${ext.toLowerCase()}`).trim();

    const nextItem: FirmwareItem = {
      id,
      slug,
      brandSlug,
      url: `/firmware/${brandSlug}/${slug}`,
      brand,
      title,
      mcu,
      family: (body.family || (catSlug === 'eeprom-data' ? 'SERIAL_EEPROM' : 'MCU')).trim().toUpperCase(),
      rawCategory: catSlug === 'eeprom-data' ? 'Inverter AC EEPROM' : 'Inverter Appliance MCU',
      category: catSlug === 'eeprom-data' ? 'EEPROM Data' : 'MCU Data',
      catSlug,
      fileName,
      fileFormat: ext,
      filesIncluded: [{ label: catSlug === 'eeprom-data' ? 'EEPROM File' : 'Flash File', name: fileName, url: '' }],
      priceInr: Number(body.priceInr ?? (catSlug === 'eeprom-data' ? 99 : 299)),
    };

    const catalog = getCatalogItems();
    catalog.unshift(nextItem);
    saveCatalogItems(catalog);
    return NextResponse.json({ ok: true, item: nextItem });
  } catch {
    return NextResponse.json({ message: 'Failed to add firmware.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id') || '';
  if (!id) return NextResponse.json({ message: 'Missing firmware ID.' }, { status: 400 });

  const catalog = getCatalogItems();
  const filtered = catalog.filter((c) => c.id !== id);
  saveCatalogItems(filtered);
  return NextResponse.json({ ok: true, remaining: filtered.length });
}
