import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getCatalogItemsAsync } from '@/lib/catalog';
import { getOrders, getSettings } from '@/lib/store';

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const catalog = await getCatalogItemsAsync();
  const orders = await getOrders();
  const settings = await getSettings();
  const revenueInr = orders.reduce((sum, o) => sum + (o.totalInr || 0), 0);

  return NextResponse.json({
    admin,
    stats: {
      totalCatalog: catalog.length,
      mcuCount: catalog.filter((c) => c.catSlug === 'mcu-data').length,
      eepromCount: catalog.filter((c) => c.catSlug === 'eeprom-data').length,
      ordersCount: orders.length,
      revenueInr,
    },
    orders: orders.slice(0, 50),
    settings: {
      ...settings,
      razorpayKeySecret: settings.razorpayKeySecret ? '••••••••' : '',
      smtpPass: settings.smtpPass ? '••••••••' : '',
    },
  });
}
