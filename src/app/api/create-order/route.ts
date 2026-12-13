import { NextResponse } from 'next/server';
import { getCatalogItemsAsync } from '@/lib/catalog';
import { getSettings } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { itemIds?: string[]; couponCode?: string; amountInr?: number };
    const catalog = await getCatalogItemsAsync();
    const itemIds = Array.isArray(body.itemIds) ? body.itemIds : [];

    let amountInr = 0;
    if (itemIds.length > 0) {
      let subtotal = 0;
      for (const id of itemIds) {
        const fw = catalog.find((c) => c.id === id);
        if (fw) subtotal += fw.priceInr;
      }
      if (subtotal <= 0) {
        return NextResponse.json({ message: 'No valid catalog items in cart.' }, { status: 400 });
      }
      const coupon = (body.couponCode || '').trim().toUpperCase() === '10LAB';
      const discount = coupon ? Math.round(subtotal * 0.1) : 0;
      amountInr = Math.max(1, subtotal - discount);
    } else {
      amountInr = Math.max(1, Math.round(Number(body.amountInr ?? 99)));
    }

    const settings = await getSettings();

    if (!settings.razorpayKeyId || !settings.razorpayKeySecret) {
      return NextResponse.json({ message: 'Razorpay is not configured in Admin Settings.' }, { status: 400 });
    }

    const auth = Buffer.from(`${settings.razorpayKeyId}:${settings.razorpayKeySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInr * 100,
        currency: 'INR',
        receipt: `el_${Date.now()}`,
      }),
    });

    const data = (await rzpRes.json()) as { id?: string; amount?: number; error?: { description?: string } };
    if (!rzpRes.ok || !data.id) {
      return NextResponse.json(
        { message: data.error?.description || 'Failed to create Razorpay order.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      mode: 'live',
      orderId: data.id,
      amount: data.amount ?? amountInr * 100,
      keyId: settings.razorpayKeyId,
    });
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }
}
