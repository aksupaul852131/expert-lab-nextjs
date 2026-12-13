import { NextResponse } from 'next/server';
import { getUserSession } from '@/lib/auth';
import { generateDownloadUrl } from '@/lib/download';
import { getOrdersByEmail } from '@/lib/store';

export async function GET() {
  const user = await getUserSession();
  if (!user) {
    return NextResponse.json({ authenticated: false, orders: [] }, { status: 401 });
  }
  const now = Math.floor(Date.now() / 1000);
  const rawOrders = await getOrdersByEmail(user.email);
  const orders = rawOrders.map((o) => ({
    ...o,
    expired: now > o.expiresAt,
    items: o.items.map((it) => ({
      ...it,
      files: it.files.map((f) => ({
        ...f,
        downloadUrl: generateDownloadUrl(o.id, it.firmwareId, f.index, o.expiresAt),
      })),
    })),
  }));
  return NextResponse.json({ authenticated: true, user, orders });
}
