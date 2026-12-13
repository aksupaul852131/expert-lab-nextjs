'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/CartContext';
import McuChipSvg from '@/components/McuChipSvg';

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponErr, setCouponErr] = useState('');
  const [alert, setAlert] = useState<{ type: 'error' | 'warn'; msg: string } | null>(null);
  const [loadingText, setLoadingText] = useState('');
  const [confirmed, setConfirmed] = useState<{
    orderId: string;
    paymentId: string;
    email: string;
    downloads: { name: string; url: string }[];
  } | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.priceInr, 0);
  const discount = appliedCoupon === '10LAB' ? Math.round(subtotal * 0.1) : 0;
  const payable = Math.max(1, subtotal - discount);

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === '10LAB') {
      setAppliedCoupon('10LAB');
      setCouponErr('');
    } else {
      setCouponErr(code ? `Invalid coupon "${code}". Try 10LAB for 10% OFF.` : 'Please enter a coupon code.');
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);
    setLoadingText('Creating Razorpay Order...');

    try {
      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemIds: cart.map((c) => c.id),
          amountInr: payable,
          couponCode: appliedCoupon,
        }),
      });
      const order = await res.json();
      if (!res.ok || order.mode !== 'live' || !order.keyId || !window.Razorpay) {
        setLoadingText('');
        setAlert({ type: 'error', msg: order.message || 'Payment gateway is not configured.' });
        return;
      }

      setLoadingText('Waiting for Razorpay...');
      const purchased = [...cart];

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: 'INR',
        name: 'Expert Lab',
        description: 'PCB Firmware & EEPROM Archive',
        order_id: order.orderId,
        prefill: { name, email, contact: phone },
        theme: { color: '#067a02' },
        modal: {
          ondismiss: () => {
            setLoadingText('');
            setAlert({ type: 'warn', msg: 'Payment was cancelled. You can retry whenever you are ready.' });
          },
        },
        handler: async (response: Record<string, string>) => {
          setLoadingText('Verifying Payment...');
          try {
            const vRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...response,
                name,
                email,
                phone,
                couponCode: appliedCoupon,
                itemIds: purchased.map((i) => i.id),
              }),
            });
            const verified = await vRes.json();
            if (!vRes.ok || !verified.verified) {
              setLoadingText('');
              setAlert({ type: 'error', msg: verified.message || 'Payment verification failed.' });
              return;
            }
            clearCart();
            setLoadingText('');
            setConfirmed({
              orderId: verified.orderId,
              paymentId: verified.paymentId,
              email,
              downloads: verified.downloads || [],
            });
          } catch {
            setLoadingText('');
            setAlert({ type: 'error', msg: 'Network error verifying payment.' });
          }
        },
      });
      rzp.open();
    } catch {
      setLoadingText('');
      setAlert({ type: 'error', msg: 'Could not reach payment server.' });
    }
  };

  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container" style={{ maxWidth: 1040 }}>
          <h1>Secure Checkout</h1>
          <p>Instant Razorpay payment (UPI, Cards, NetBanking) with immediate 24-hour download links.</p>
        </div>
      </div>

      <div className="el-container" style={{ maxWidth: 1040 }}>

        {confirmed ? (
          <div className="el-confirm-card">
            <div className="el-confirm-head">
              <div className="el-confirm-badge" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <div>
                <h2 className="el-confirm-title">Order Confirmed</h2>
                <p className="el-confirm-sub">
                  Payment verified. A copy of your receipt &amp; download links has been sent to <strong>{confirmed.email}</strong>.
                </p>
              </div>
            </div>

            <div className="el-confirm-meta">
              <div className="el-confirm-chip">
                <span>Order ID</span>
                <strong>{confirmed.orderId}</strong>
              </div>
              <div className="el-confirm-chip">
                <span>Payment ID</span>
                <code>{confirmed.paymentId}</code>
              </div>
            </div>

            <div className="el-confirm-dl-box">
              <div className="el-confirm-dl-head">
                <h3>Your Firmware Downloads</h3>
                <span className="el-confirm-ttl">Valid 24 Hours</span>
              </div>
              <div className="el-confirm-dl-list">
                {confirmed.downloads.map((d, idx) => (
                  <div key={idx} className="el-confirm-dl-row">
                    <div className="el-confirm-dl-file">
                      <div className="el-confirm-dl-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                      </div>
                      <div className="el-confirm-dl-name-wrap">
                        <div className="el-confirm-dl-name">{d.name}</div>
                        <div className="el-confirm-dl-note">Verified archive file &middot; Instant download</div>
                      </div>
                    </div>
                    <a href={d.url} className="el-btn el-btn-primary el-btn-sm el-confirm-dl-btn">
                      Download &darr;
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="el-confirm-actions">
              <Link href="/" className="el-btn el-btn-primary">Back to Catalog</Link>
              <Link href="/my-account" className="el-btn el-btn-outline">View My Account</Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="el-empty-state" style={{ marginBottom: 64 }}>
            <h3>Your checkout cart is empty</h3>
            <p style={{ margin: '8px 0 20px', color: 'var(--el-muted)' }}>
              Select an EEPROM or MCU firmware from the catalog to continue.
            </p>
            <Link href="/" className="el-btn el-btn-primary">Browse Catalog</Link>
          </div>
        ) : (
          <div className="el-checkout-grid">
            <div className="el-card" style={{ padding: 28 }}>
              <h2 style={{ margin: '0 0 18px', fontSize: 20 }}>Customer Details</h2>
              {alert && (
                <div className={`el-alert el-alert-${alert.type}`}>{alert.msg}</div>
              )}
              <form onSubmit={handlePay}>
                <div className="el-form-group">
                  <label htmlFor="elChkName">Full Name</label>
                  <input id="elChkName" type="text" className="el-input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" />
                </div>
                <div className="el-form-group">
                  <label htmlFor="elChkEmail">Email Address (for receipt &amp; download link)</label>
                  <input id="elChkEmail" type="email" className="el-input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="technician@example.com" />
                </div>
                <div className="el-form-group">
                  <label htmlFor="elChkPhone">WhatsApp / Phone Number</label>
                  <input id="elChkPhone" type="tel" className="el-input" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98XXXXXXXX" />
                </div>
                <button type="submit" className="el-btn el-btn-primary" style={{ width: '100%' }} disabled={Boolean(loadingText)}>
                  {loadingText || `Pay ₹${payable} with Razorpay`}
                </button>
              </form>
            </div>

            <aside className="el-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 14, borderBottom: '1px solid var(--el-border)', marginBottom: 14 }}>
                <strong style={{ fontFamily: 'var(--el-heading-font)', fontSize: 18, color: 'var(--el-dark)' }}>Order Summary</strong>
                <span className="el-drawer-count">{cart.length} item{cart.length > 1 ? 's' : ''}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {cart.map((item) => (
                  <div key={item.id} className="el-cart-item" style={{ padding: 12 }}>
                    <div className="el-cart-item-thumb">
                      <McuChipSvg mcu={item.mcu} uid={`chk_${item.id}`} size="sm" />
                    </div>
                    <div className="el-cart-item-info">
                      <div className="el-cart-item-meta">{item.brand} · {item.mcu}</div>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: 'var(--el-dark)', lineHeight: 1.3 }}>{item.title}</div>
                    </div>
                    <strong style={{ fontFamily: 'var(--el-heading-font)', fontSize: 15, color: 'var(--el-dark)', flexShrink: 0 }}>₹{item.priceInr}</strong>
                  </div>
                ))}
              </div>

              <div className="el-coupon-box">
                <label htmlFor="elCouponInput" className="el-coupon-label">Have a Coupon Code?</label>
                <div className="el-coupon-row">
                  <input
                    id="elCouponInput"
                    type="text"
                    className="el-input el-coupon-input"
                    placeholder="Enter code (e.g. 10LAB)"
                    value={appliedCoupon || couponInput}
                    readOnly={Boolean(appliedCoupon)}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  {appliedCoupon ? (
                    <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={() => { setAppliedCoupon(''); setCouponInput(''); }}>
                      Remove
                    </button>
                  ) : (
                    <button type="button" className="el-btn el-btn-primary el-btn-sm" onClick={applyCoupon}>
                      Apply
                    </button>
                  )}
                </div>
                {appliedCoupon && (
                  <div className="el-coupon-msg is-success">
                    Coupon <strong>10LAB</strong> applied — 10% OFF (-₹{discount})
                  </div>
                )}
                {couponErr && <div className="el-coupon-msg is-error">{couponErr}</div>}
              </div>

              <div className="el-cart-summary-row">
                <span>Subtotal</span>
                <strong>₹{subtotal}</strong>
              </div>
              {discount > 0 && (
                <div className="el-cart-summary-row" style={{ color: 'var(--el-accent)' }}>
                  <span>Coupon Discount (10LAB · 10%)</span>
                  <strong>-₹{discount}</strong>
                </div>
              )}
              <div className="el-cart-summary-row">
                <span>Digital Delivery (24h Link)</span>
                <strong style={{ color: 'var(--el-accent)' }}>Free</strong>
              </div>
              <div className="el-cart-summary-total" style={{ paddingBottom: 0 }}>
                <span>Total Payable</span>
                <span style={{ fontSize: 24 }}>₹{payable}</span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
