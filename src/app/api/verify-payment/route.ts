import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getCatalogItemsAsync } from '@/lib/catalog';
import { generateDownloadUrl } from '@/lib/download';
import { escapeHtml, sendBrandedEmail } from '@/lib/email';
import { addOrder, getSettings } from '@/lib/store';
import type { OrderItemRecord, OrderRecord } from '@/lib/types';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      name?: string;
      email?: string;
      phone?: string;
      couponCode?: string;
      itemIds?: string[];
    };

    const settings = await getSettings();
    const orderId = body.razorpay_order_id || '';
    const paymentId = body.razorpay_payment_id || '';
    const signature = body.razorpay_signature || '';

    if (!settings.razorpayKeySecret || !orderId || !paymentId || !signature) {
      return NextResponse.json({ verified: false, message: 'Missing Razorpay signature details.' }, { status: 403 });
    }

    const expected = crypto
      .createHmac('sha256', settings.razorpayKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return NextResponse.json({ verified: false, message: 'Payment signature verification failed.' }, { status: 403 });
    }

    const catalog = await getCatalogItemsAsync();
    const itemIds = Array.isArray(body.itemIds) ? body.itemIds : [];
    const coupon = (body.couponCode || '').trim().toUpperCase() === '10LAB' ? '10LAB' : '';
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + 24 * 60 * 60;
    const orderRef = `EL-${Date.now().toString().slice(-6)}`;

    let subtotal = 0;
    const orderItems: OrderItemRecord[] = [];
    const downloads: { name: string; url: string }[] = [];

    for (const id of itemIds) {
      const fw = catalog.find((c) => c.id === id);
      if (!fw) continue;
      subtotal += fw.priceInr;
      const files = fw.filesIncluded.map((f, idx) => {
        const dlUrl = generateDownloadUrl(orderRef, fw.id, idx, expiresAt);
        downloads.push({ name: f.name, url: dlUrl });
        return { name: f.name, index: idx };
      });
      orderItems.push({
        firmwareId: fw.id,
        title: fw.title,
        brand: fw.brand,
        mcu: fw.mcu,
        priceInr: fw.priceInr,
        files,
      });
    }

    const discount = coupon === '10LAB' ? Math.round(subtotal * 0.1) : 0;
    const total = Math.max(1, subtotal - discount);

    // Verify with Razorpay API that the paid order amount matches server-computed total
    const auth = Buffer.from(`${settings.razorpayKeyId}:${settings.razorpayKeySecret}`).toString('base64');
    const rzpOrderRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!rzpOrderRes.ok) {
      return NextResponse.json({ verified: false, message: 'Unable to verify order amount with Razorpay.' }, { status: 403 });
    }
    const rzpOrder = (await rzpOrderRes.json()) as { amount?: number; amount_paid?: number };
    if (Number(rzpOrder.amount ?? 0) < total * 100) {
      return NextResponse.json({ verified: false, message: 'Order amount mismatch detected.' }, { status: 403 });
    }

    const record: OrderRecord = {
      id: orderRef,
      paymentId,
      razorpayOrderId: orderId,
      customerName: (body.name || '').trim() || 'Technician',
      email: (body.email || '').trim().toLowerCase(),
      phone: (body.phone || '').trim(),
      couponCode: coupon,
      subtotalInr: subtotal,
      discountInr: discount,
      totalInr: total,
      status: 'completed',
      createdAt: now,
      expiresAt,
      items: orderItems,
    };

    await addOrder(record);

    if (record.email && downloads.length > 0) {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://expertlab.shop';
      const dlHtml = downloads
        .map(
          (d) =>
            `<div style="padding:10px 12px;margin-bottom:8px;background:#ffffff;border:1px solid #d5e6d6;border-radius:10px;">
              <div style="font-family:monospace;font-size:12.5px;font-weight:700;color:#0e1710;margin-bottom:6px;">${d.name}</div>
              <a href="${siteUrl}${d.url}" style="display:inline-block;padding:7px 14px;background:#067a02;color:#ffffff;text-decoration:none;border-radius:999px;font-size:12px;font-weight:700;">Download File</a>
            </div>`
        )
        .join('');

      await sendBrandedEmail(
        record.email,
        `Expert Lab Order Confirmed — ${orderRef}`,
        `Order Confirmed (${orderRef})`,
        `<p>Thank you, <strong>${escapeHtml(record.customerName)}</strong>! Payment ID: <code>${escapeHtml(paymentId)}</code> · Total Paid: <strong>₹${total}</strong>${coupon ? ` (Coupon ${coupon})` : ''}.</p>
         <div style="margin:18px 0;padding:16px;background:#f7fbf7;border:1px solid #bfe5bf;border-radius:12px;">
           <h3 style="margin:0 0 8px;color:#067a02;">Your Archive Downloads (Valid 24 Hours)</h3>
           ${dlHtml}
         </div>`,
        'View My Account',
        `${siteUrl}/my-account`
      );
    }

    return NextResponse.json({
      verified: true,
      paymentId,
      orderId: orderRef,
      downloads,
    });
  } catch {
    return NextResponse.json({ verified: false, message: 'Server error verifying payment.' }, { status: 500 });
  }
}
