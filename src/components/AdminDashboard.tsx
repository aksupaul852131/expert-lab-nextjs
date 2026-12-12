'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { FirmwareItem, OrderRecord, SiteSettings } from '@/lib/types';

interface OverviewStats {
  totalCatalog: number;
  mcuCount: number;
  eepromCount: number;
  ordersCount: number;
  revenueInr: number;
}

export default function AdminDashboard({
  initialCatalog,
  adminEmail,
}: {
  initialCatalog: FirmwareItem[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'overview' | 'orders' | 'catalog' | 'settings'>('overview');
  const [stats, setStats] = useState<OverviewStats>({
    totalCatalog: initialCatalog.length,
    mcuCount: initialCatalog.filter((c) => c.catSlug === 'mcu-data').length,
    eepromCount: initialCatalog.filter((c) => c.catSlug === 'eeprom-data').length,
    ordersCount: 0,
    revenueInr: 0,
  });
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [catalog, setCatalog] = useState<FirmwareItem[]>(initialCatalog);
  const [search, setSearch] = useState('');
  const [settings, setSettings] = useState<SiteSettings>({
    razorpayKeyId: '',
    razorpayKeySecret: '',
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpSecure: 'tls',
    smtpUser: '',
    smtpPass: '',
  });
  const [msg, setMsg] = useState('');

  // Add firmware form state
  const [newBrand, setNewBrand] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newMcu, setNewMcu] = useState('24C04');
  const [newCat, setNewCat] = useState<'eeprom-data' | 'mcu-data'>('eeprom-data');
  const [newPrice, setNewPrice] = useState('99');

  const loadOverview = async () => {
    const res = await fetch('/api/admin/overview');
    if (res.status === 401) {
      router.push('/admin/login');
      return;
    }
    const data = await res.json();
    if (data.stats) setStats(data.stats);
    if (data.orders) setOrders(data.orders);
    if (data.settings) setSettings(data.settings);
  };

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const handleAddFirmware = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/admin/firmware', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand: newBrand,
        title: newTitle,
        mcu: newMcu,
        catSlug: newCat,
        priceInr: Number(newPrice),
      }),
    });
    const data = await res.json();
    if (res.ok && data.item) {
      setCatalog((prev) => [data.item, ...prev]);
      setNewBrand('');
      setNewTitle('');
      setMsg(`Added "${data.item.title}" to catalog.`);
      loadOverview();
    } else {
      setMsg(data.message || 'Failed to add item.');
    }
  };

  const handleDeleteFirmware = async (id: string) => {
    const res = await fetch(`/api/admin/firmware?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setCatalog((prev) => prev.filter((c) => c.id !== id));
      setMsg('Firmware removed from catalog.');
      loadOverview();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setMsg('Razorpay & SMTP settings saved.');
    } else {
      setMsg('Failed to save settings.');
    }
  };

  const handleTestEmail = async () => {
    setMsg('');
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test_email', testTo: adminEmail }),
    });
    const data = await res.json();
    setMsg(data.message || 'Test email triggered.');
  };

  const visibleCatalog = catalog
    .filter((c) => !search.trim() || `${c.brand} ${c.title} ${c.mcu}`.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 40);

  return (
    <main className="el-main el-page-main">
      <div className="el-container" style={{ paddingTop: 28, paddingBottom: 64 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14, marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Expert Lab Admin</h1>
            <p style={{ margin: '4px 0 0', color: 'var(--el-muted)', fontSize: 13.5 }}>Signed in as {adminEmail}</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {(['overview', 'orders', 'catalog', 'settings'] as const).map((t) => (
              <button
                key={t}
                type="button"
                className={`el-btn el-btn-sm ${tab === t ? 'el-btn-primary' : 'el-btn-outline'}`}
                onClick={() => setTab(t)}
                style={{ textTransform: 'capitalize' }}
              >
                {t}
              </button>
            ))}
            <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>

        {msg && <div className="el-alert el-alert-success" style={{ marginBottom: 18 }}>{msg}</div>}

        {tab === 'overview' && (
          <div className="el-appliances-grid">
            <div className="el-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 12.5, color: 'var(--el-muted)', fontWeight: 700 }}>Total Revenue</div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 6 }}>₹{stats.revenueInr}</div>
            </div>
            <div className="el-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 12.5, color: 'var(--el-muted)', fontWeight: 700 }}>Orders Completed</div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 6 }}>{stats.ordersCount}</div>
            </div>
            <div className="el-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 12.5, color: 'var(--el-muted)', fontWeight: 700 }}>MCU Packages</div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 6 }}>{stats.mcuCount}</div>
            </div>
            <div className="el-card" style={{ padding: 22 }}>
              <div style={{ fontSize: 12.5, color: 'var(--el-muted)', fontWeight: 700 }}>EEPROM Dumps</div>
              <div style={{ fontSize: 30, fontWeight: 800, marginTop: 6 }}>{stats.eepromCount}</div>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="el-card" style={{ padding: 22, overflowX: 'auto' }}>
            <h2 style={{ marginTop: 0 }}>Recent Orders ({orders.length})</h2>
            {orders.length === 0 ? (
              <p style={{ color: 'var(--el-muted)' }}>No orders yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--el-border)' }}>
                    <th style={{ padding: '10px 8px' }}>Order</th>
                    <th style={{ padding: '10px 8px' }}>Customer</th>
                    <th style={{ padding: '10px 8px' }}>Coupon</th>
                    <th style={{ padding: '10px 8px' }}>Amount</th>
                    <th style={{ padding: '10px 8px' }}>Payment ID</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} style={{ borderBottom: '1px solid var(--el-border)' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>{o.id}</td>
                      <td style={{ padding: '10px 8px' }}>{o.email}</td>
                      <td style={{ padding: '10px 8px' }}>{o.couponCode || '—'}</td>
                      <td style={{ padding: '10px 8px', fontWeight: 700 }}>₹{o.totalInr}</td>
                      <td style={{ padding: '10px 8px', fontFamily: 'var(--el-mono)', fontSize: 12 }}>{o.paymentId}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'catalog' && (
          <div style={{ display: 'grid', gap: 24 }}>
            <form className="el-card" style={{ padding: 22 }} onSubmit={handleAddFirmware}>
              <h2 style={{ margin: '0 0 14px', fontSize: 18 }}>Add Firmware Entry</h2>
              <div className="el-modal-grid">
                <div className="el-form-group">
                  <label>Brand</label>
                  <input className="el-input" required value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="SAMSUNG" />
                </div>
                <div className="el-form-group">
                  <label>Board / Title</label>
                  <input className="el-input" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="DA41-00814A DOUBLE DOOR" />
                </div>
                <div className="el-form-group">
                  <label>MCU / IC</label>
                  <input className="el-input" required value={newMcu} onChange={(e) => setNewMcu(e.target.value)} placeholder="24C04" />
                </div>
                <div className="el-form-group">
                  <label>Type</label>
                  <select className="el-input" value={newCat} onChange={(e) => { const v = e.target.value as 'eeprom-data' | 'mcu-data'; setNewCat(v); setNewPrice(v === 'mcu-data' ? '299' : '99'); }}>
                    <option value="eeprom-data">EEPROM Data</option>
                    <option value="mcu-data">MCU Data</option>
                  </select>
                </div>
                <div className="el-form-group">
                  <label>Price (INR)</label>
                  <input type="number" className="el-input" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="el-btn el-btn-primary">Add to Catalog</button>
            </form>

            <div className="el-card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: 18 }}>Catalog Items ({catalog.length})</h2>
                <input type="search" className="el-input" style={{ maxWidth: 280 }} placeholder="Search brand, title, IC..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {visibleCatalog.map((item) => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 12px', border: '1px solid var(--el-border)', borderRadius: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 13.5 }}>{item.brand} — {item.title}</strong>
                      <div style={{ fontSize: 12, color: 'var(--el-muted)', fontFamily: 'var(--el-mono)' }}>{item.mcu} · ₹{item.priceInr}</div>
                    </div>
                    <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={() => handleDeleteFirmware(item.id)}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <form className="el-card" style={{ padding: 24, maxWidth: 680 }} onSubmit={handleSaveSettings}>
            <h2 style={{ margin: '0 0 14px', fontSize: 20 }}>Razorpay &amp; SMTP Settings</h2>
            <div className="el-form-group">
              <label>Razorpay Key ID</label>
              <input className="el-input" value={settings.razorpayKeyId} onChange={(e) => setSettings({ ...settings, razorpayKeyId: e.target.value })} />
            </div>
            <div className="el-form-group">
              <label>Razorpay Key Secret</label>
              <input type="password" className="el-input" value={settings.razorpayKeySecret} onChange={(e) => setSettings({ ...settings, razorpayKeySecret: e.target.value })} />
            </div>
            <div className="el-modal-grid">
              <div className="el-form-group">
                <label>SMTP Host</label>
                <input className="el-input" value={settings.smtpHost} onChange={(e) => setSettings({ ...settings, smtpHost: e.target.value })} />
              </div>
              <div className="el-form-group">
                <label>SMTP Port</label>
                <input type="number" className="el-input" value={settings.smtpPort} onChange={(e) => setSettings({ ...settings, smtpPort: Number(e.target.value) })} />
              </div>
              <div className="el-form-group">
                <label>SMTP User</label>
                <input className="el-input" value={settings.smtpUser} onChange={(e) => setSettings({ ...settings, smtpUser: e.target.value })} />
              </div>
              <div className="el-form-group">
                <label>SMTP App Password</label>
                <input type="password" className="el-input" value={settings.smtpPass} onChange={(e) => setSettings({ ...settings, smtpPass: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button type="submit" className="el-btn el-btn-primary">Save Settings</button>
              <button type="button" className="el-btn el-btn-outline" onClick={handleTestEmail}>Send Test Email</button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
