'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FirmwareItem, OrderRecord, SiteSettings } from '@/lib/types';

interface OverviewStats {
  totalCatalog: number;
  mcuCount: number;
  eepromCount: number;
  ordersCount: number;
  revenueInr: number;
}

type AdminTab = 'overview' | 'orders' | 'catalog' | 'settings';

export default function AdminDashboard({
  initialCatalog,
  adminEmail,
}: {
  initialCatalog: FirmwareItem[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
  const [catFilter, setCatFilter] = useState<'all' | 'mcu-data' | 'eeprom-data'>('all');
  const [settings, setSettings] = useState<SiteSettings>({
    razorpayKeyId: '',
    razorpayKeySecret: '',
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpSecure: 'tls',
    smtpUser: '',
    smtpPass: '',
  });
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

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
    setMsg(null);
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
      setShowAddForm(false);
      setMsg({ type: 'success', text: `Added "${data.item.title}" to catalog.` });
      loadOverview();
    } else {
      setMsg({ type: 'error', text: data.message || 'Failed to add item.' });
    }
  };

  const handleDeleteFirmware = async (id: string) => {
    setMsg(null);
    const res = await fetch(`/api/admin/firmware?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setCatalog((prev) => prev.filter((c) => c.id !== id));
      setMsg({ type: 'success', text: 'Firmware removed from catalog.' });
      loadOverview();
    } else {
      setMsg({ type: 'error', text: 'Failed to remove firmware.' });
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setMsg({ type: 'success', text: 'Razorpay & SMTP settings saved.' });
    } else {
      setMsg({ type: 'error', text: 'Failed to save settings.' });
    }
  };

  const handleTestEmail = async () => {
    setMsg(null);
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test_email', testTo: adminEmail }),
    });
    const data = await res.json();
    setMsg({ type: res.ok ? 'success' : 'error', text: data.message || 'Test email triggered.' });
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      `${o.id} ${o.email} ${o.customerName} ${o.paymentId} ${o.couponCode}`.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const visibleCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog
      .filter((c) => {
        if (catFilter !== 'all' && c.catSlug !== catFilter) return false;
        if (!q) return true;
        return `${c.brand} ${c.title} ${c.mcu} ${c.family}`.toLowerCase().includes(q);
      })
      .slice(0, 60);
  }, [catalog, catFilter, search]);

  const mcuPct = stats.totalCatalog ? Math.round((stats.mcuCount / stats.totalCatalog) * 100) : 0;
  const eepromPct = 100 - mcuPct;

  const navItems: { id: AdminTab; label: string; badge?: number; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      ),
    },
    {
      id: 'orders',
      label: 'Orders',
      badge: orders.length,
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    {
      id: 'catalog',
      label: 'Firmware Catalog',
      badge: catalog.length,
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="7" y="7" width="10" height="10" rx="1.5" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
        </svg>
      ),
    },
    {
      id: 'settings',
      label: 'Integrations & Settings',
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
    },
  ];

  const switchTab = (next: AdminTab) => {
    setTab(next);
    setSidebarOpen(false);
    setMsg(null);
  };

  return (
    <div className="el-adm-shell">
      {sidebarOpen && <div className="el-adm-backdrop" onClick={() => setSidebarOpen(false)} />}

      <aside className={`el-adm-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="el-adm-brand">
          <img src="/assets/logo.png" alt="Expert Lab" width={28} height={28} />
          <div>
            <strong>Expert Lab</strong>
            <span>ADMIN WORKSPACE</span>
          </div>
        </div>

        <div className="el-adm-nav-label">Workspace</div>
        <nav className="el-adm-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`el-adm-nav-btn ${tab === item.id ? 'active' : ''}`}
              onClick={() => switchTab(item.id)}
            >
              <span className="el-adm-nav-icon">{item.icon}</span>
              <span className="el-adm-nav-text">{item.label}</span>
              {typeof item.badge === 'number' && <span className="el-adm-nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="el-adm-sidebar-foot">
          <Link href="/" target="_blank" className="el-adm-store-link">
            <span>View Storefront</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </Link>

          <div className="el-adm-user-box">
            <div className="el-adm-avatar">{adminEmail.slice(0, 1).toUpperCase()}</div>
            <div className="el-adm-user-meta">
              <strong>Administrator</strong>
              <span>{adminEmail}</span>
            </div>
          </div>

          <button type="button" className="el-adm-logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="el-adm-main">
        <header className="el-adm-topbar">
          <div className="el-adm-topbar-left">
            <button
              type="button"
              className="el-adm-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div>
              <div className="el-adm-crumb">Workspace / {navItems.find((n) => n.id === tab)?.label}</div>
              <h1 className="el-adm-page-title">{navItems.find((n) => n.id === tab)?.label}</h1>
            </div>
          </div>

          <div className="el-adm-topbar-right">
            <div className="el-adm-search-wrap">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                placeholder={tab === 'orders' ? 'Search orders, email, payment ID...' : 'Search brand, board, IC...'}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (tab === 'overview' && e.target.value.trim()) setTab('catalog');
                }}
              />
            </div>
            <button
              type="button"
              className="el-btn el-btn-primary el-btn-sm"
              onClick={() => {
                setTab('catalog');
                setShowAddForm(true);
              }}
            >
              + Add Firmware
            </button>
          </div>
        </header>

        <div className="el-adm-content">
          <div className="el-adm-mobile-search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              placeholder={tab === 'orders' ? 'Search orders, email, payment ID...' : 'Search brand, board, IC...'}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (tab === 'overview' && e.target.value.trim()) setTab('catalog');
              }}
            />
          </div>

          {msg && (
            <div className={`el-alert ${msg.type === 'error' ? 'el-alert-error' : 'el-alert-success'} el-adm-tab-stage`} style={{ marginBottom: 18 }}>
              {msg.text}
            </div>
          )}

          <div key={tab} className="el-adm-tab-stage">
          {tab === 'overview' && (
            <>
              <div className="el-adm-kpi-grid">
                <div className="el-adm-kpi-card">
                  <div className="el-adm-kpi-head">
                    <span>Total Revenue</span>
                    <span className="el-adm-kpi-pill">INR</span>
                  </div>
                  <div className="el-adm-kpi-val">₹{stats.revenueInr.toLocaleString('en-IN')}</div>
                  <div className="el-adm-kpi-sub">From {stats.ordersCount} completed order{stats.ordersCount === 1 ? '' : 's'}</div>
                </div>

                <div className="el-adm-kpi-card">
                  <div className="el-adm-kpi-head">
                    <span>Orders Completed</span>
                    <span className="el-adm-kpi-pill">Instant</span>
                  </div>
                  <div className="el-adm-kpi-val">{stats.ordersCount}</div>
                  <div className="el-adm-kpi-sub">24h signed link delivery</div>
                </div>

                <div className="el-adm-kpi-card">
                  <div className="el-adm-kpi-head">
                    <span>MCU Packages</span>
                    <span className="el-adm-kpi-pill">₹299</span>
                  </div>
                  <div className="el-adm-kpi-val">{stats.mcuCount}</div>
                  <div className="el-adm-kpi-sub">{mcuPct}% of total catalog</div>
                </div>

                <div className="el-adm-kpi-card">
                  <div className="el-adm-kpi-head">
                    <span>EEPROM Dumps</span>
                    <span className="el-adm-kpi-pill">₹99</span>
                  </div>
                  <div className="el-adm-kpi-val">{stats.eepromCount}</div>
                  <div className="el-adm-kpi-sub">{eepromPct}% of total catalog</div>
                </div>
              </div>

              <div className="el-adm-overview-grid">
                <div className="el-adm-panel">
                  <div className="el-adm-panel-head">
                    <div>
                      <h2>Recent Orders</h2>
                      <p>Latest verified Razorpay checkouts</p>
                    </div>
                    <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={() => switchTab('orders')}>
                      View All
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <div className="el-adm-empty">No orders recorded yet.</div>
                  ) : (
                    <div className="el-adm-table-wrap">
                      <table className="el-adm-table">
                        <thead>
                          <tr>
                            <th>Order</th>
                            <th>Customer</th>
                            <th>Amount</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.slice(0, 6).map((o) => (
                            <tr key={o.id}>
                              <td><strong>{o.id}</strong></td>
                              <td>
                                <div className="el-adm-cell-main">{o.customerName || 'Customer'}</div>
                                <div className="el-adm-cell-sub">{o.email}</div>
                              </td>
                              <td><strong>₹{o.totalInr}</strong></td>
                              <td><span className="el-adm-status-ok">Completed</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="el-adm-panel">
                  <div className="el-adm-panel-head">
                    <div>
                      <h2>System &amp; Catalog Health</h2>
                      <p>Live store &amp; integration status</p>
                    </div>
                  </div>

                  <div className="el-adm-health-list">
                    <div className="el-adm-health-row">
                      <span>Razorpay Gateway</span>
                      <span className={settings.razorpayKeyId ? 'el-adm-status-ok' : 'el-adm-status-warn'}>
                        {settings.razorpayKeyId ? 'Configured' : 'Missing Key'}
                      </span>
                    </div>
                    <div className="el-adm-health-row">
                      <span>SMTP Email ({settings.smtpHost || 'smtp'})</span>
                      <span className={settings.smtpUser ? 'el-adm-status-ok' : 'el-adm-status-warn'}>
                        {settings.smtpUser ? 'Connected' : 'Not Set'}
                      </span>
                    </div>
                    <div className="el-adm-health-row">
                      <span>Active Promo Code</span>
                      <span className="el-adm-mono-pill">10LAB (10% OFF)</span>
                    </div>
                  </div>

                  <div className="el-adm-bar-block">
                    <div className="el-adm-bar-labels">
                      <span>EEPROM ({eepromPct}%)</span>
                      <span>MCU ({mcuPct}%)</span>
                    </div>
                    <div className="el-adm-bar-track">
                      <div className="el-adm-bar-fill" style={{ width: `${eepromPct}%` }} />
                    </div>
                  </div>

                  <div className="el-adm-quick-actions">
                    <button
                      type="button"
                      className="el-btn el-btn-outline el-btn-sm"
                      onClick={() => {
                        setTab('catalog');
                        setShowAddForm(true);
                      }}
                    >
                      + New Firmware
                    </button>
                    <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={handleTestEmail}>
                      Send Test Email
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'orders' && (
            <div className="el-adm-panel">
              <div className="el-adm-panel-head">
                <div>
                  <h2>All Orders ({filteredOrders.length})</h2>
                  <p>Completed Razorpay transactions and 24-hour download access</p>
                </div>
              </div>
              {filteredOrders.length === 0 ? (
                <div className="el-adm-empty">No matching orders found.</div>
              ) : (
                <div className="el-adm-table-wrap">
                  <table className="el-adm-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Coupon</th>
                        <th>Amount</th>
                        <th>Payment ID</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td><strong>{o.id}</strong></td>
                          <td>
                            <div className="el-adm-cell-main">{o.customerName || 'Customer'}</div>
                            <div className="el-adm-cell-sub">{o.email}</div>
                          </td>
                          <td>{o.items?.length || 1} file pkg</td>
                          <td>{o.couponCode ? <span className="el-adm-mono-pill">{o.couponCode}</span> : '—'}</td>
                          <td><strong>₹{o.totalInr}</strong></td>
                          <td className="el-adm-mono">{o.paymentId}</td>
                          <td><span className="el-adm-status-ok">Completed</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'catalog' && (
            <div style={{ display: 'grid', gap: 20 }}>
              {showAddForm && (
                <form className="el-adm-panel el-adm-slide-down" onSubmit={handleAddFirmware}>
                  <div className="el-adm-panel-head">
                    <div>
                      <h2>Add Firmware Entry</h2>
                      <p>Publish a new EEPROM dump or MCU package to the live catalog</p>
                    </div>
                    <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={() => setShowAddForm(false)}>
                      Close
                    </button>
                  </div>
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
                      <select
                        className="el-input"
                        value={newCat}
                        onChange={(e) => {
                          const v = e.target.value as 'eeprom-data' | 'mcu-data';
                          setNewCat(v);
                          setNewPrice(v === 'mcu-data' ? '299' : '99');
                        }}
                      >
                        <option value="eeprom-data">EEPROM Data</option>
                        <option value="mcu-data">MCU Data</option>
                      </select>
                    </div>
                    <div className="el-form-group">
                      <label>Price (INR)</label>
                      <input type="number" className="el-input" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
                    </div>
                  </div>
                  <button type="submit" className="el-btn el-btn-primary">Publish to Catalog</button>
                </form>
              )}

              <div className="el-adm-panel">
                <div className="el-adm-panel-head">
                  <div>
                    <h2>Catalog Inventory ({catalog.length})</h2>
                    <p>Showing {visibleCatalog.length} matching entries</p>
                  </div>
                  <div className="el-adm-filter-pills">
                    {(['all', 'eeprom-data', 'mcu-data'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        className={`el-adm-pill-btn ${catFilter === f ? 'active' : ''}`}
                        onClick={() => setCatFilter(f)}
                      >
                        {f === 'all' ? 'All' : f === 'eeprom-data' ? 'EEPROM' : 'MCU'}
                      </button>
                    ))}
                    {!showAddForm && (
                      <button type="button" className="el-btn el-btn-primary el-btn-sm" onClick={() => setShowAddForm(true)}>
                        + Add Entry
                      </button>
                    )}
                  </div>
                </div>

                <div className="el-fm-pathbar">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>root</span>
                  <span className="el-fm-sep">/</span>
                  <span>firmware-archive</span>
                  <span className="el-fm-sep">/</span>
                  <strong>{catFilter === 'all' ? 'all-packages' : catFilter}</strong>
                </div>

                {visibleCatalog.length === 0 ? (
                  <div className="el-adm-empty">No matching firmware files found.</div>
                ) : (
                  <div className="el-fm-list">
                    {visibleCatalog.map((item) => {
                      const isMcu = item.catSlug === 'mcu-data';
                      return (
                        <div key={item.id} className="el-fm-row">
                          <div className="el-fm-left">
                            <div className={`el-fm-icon ${isMcu ? 'is-mcu' : 'is-eeprom'}`} aria-hidden="true">
                              {isMcu ? (
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                                </svg>
                              ) : (
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                  <line x1="9" y1="14" x2="15" y2="14" />
                                </svg>
                              )}
                            </div>
                            <div className="el-fm-info">
                              <div className="el-fm-title" title={item.title}>{item.title}</div>
                              <div className="el-fm-filename" title={item.fileName}>{item.fileName}</div>
                            </div>
                          </div>

                          <div className="el-fm-right">
                            <div className="el-fm-tags">
                              <span className="el-adm-brand-tag el-fm-nowrap">{item.brand}</span>
                              <span className="el-adm-mono-pill el-fm-nowrap">{item.mcu}</span>
                              <span className="el-fm-type-tag el-fm-nowrap">{isMcu ? 'MCU' : 'EEPROM'}</span>
                            </div>
                            <div className="el-fm-actions">
                              <strong className="el-fm-price el-fm-nowrap">₹{item.priceInr}</strong>
                              <Link href={item.url} target="_blank" className="el-btn el-btn-outline el-btn-sm el-fm-nowrap">
                                View
                              </Link>
                              <button
                                type="button"
                                className="el-btn el-btn-outline el-btn-sm el-fm-del el-fm-nowrap"
                                onClick={() => handleDeleteFirmware(item.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form className="el-adm-settings-grid" onSubmit={handleSaveSettings}>
              <div className="el-adm-panel">
                <div className="el-adm-panel-head">
                  <div>
                    <h2>Razorpay Checkout</h2>
                    <p>API keys for INR payment processing</p>
                  </div>
                </div>
                <div className="el-form-group">
                  <label>Razorpay Key ID</label>
                  <input className="el-input" value={settings.razorpayKeyId} onChange={(e) => setSettings({ ...settings, razorpayKeyId: e.target.value })} />
                </div>
                <div className="el-form-group">
                  <label>Razorpay Key Secret</label>
                  <input type="password" className="el-input" value={settings.razorpayKeySecret} onChange={(e) => setSettings({ ...settings, razorpayKeySecret: e.target.value })} />
                </div>
              </div>

              <div className="el-adm-panel">
                <div className="el-adm-panel-head">
                  <div>
                    <h2>SMTP Email Delivery</h2>
                    <p>Order receipts &amp; password reset emails</p>
                  </div>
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
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                  <button type="submit" className="el-btn el-btn-primary">Save Settings</button>
                  <button type="button" className="el-btn el-btn-outline" onClick={handleTestEmail}>Send Test Email</button>
                </div>
              </div>
            </form>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
