'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { FirmwareItem } from '@/lib/types';
import { useCart } from './CartContext';

interface SiteHeaderProps {
  catalog: FirmwareItem[];
  userName?: string | null;
}

export default function SiteHeader({ catalog, userName }: SiteHeaderProps) {
  const pathname = usePathname();
  const { cart, openCart } = useCart();

  const isStandaloneAuth = pathname.startsWith('/admin') || pathname === '/maintenance' || (pathname === '/my-account' && !userName);

  const [couponText, setCouponText] = useState('10LAB');
  const [headerQuery, setHeaderQuery] = useState('');
  const [overlayQuery, setOverlayQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const filterMatches = (q: string, limit = 6) => {
    const clean = q.trim().toLowerCase();
    if (clean.length < 2) return [];
    return catalog
      .filter((item) => `${item.brand} ${item.title} ${item.mcu} ${item.family} ${item.fileName}`.toLowerCase().includes(clean))
      .slice(0, limit);
  };

  const headerMatches = filterMatches(headerQuery, 6);
  const overlayMatches = filterMatches(overlayQuery, 8);

  useEffect(() => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setHeaderQuery('');
    setOverlayQuery('');
  }, [pathname]);

  if (isStandaloneAuth) {
    return null;
  }

  const copyCoupon = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText('10LAB').catch(() => {});
    }
    setCouponText('Copied!');
    setTimeout(() => setCouponText('10LAB'), 1600);
  };

  return (
    <>
      <div className="el-promo-bar" role="region" aria-label="Discount Offer">
        <div className="el-container el-promo-inner">
          <span className="el-promo-text">10% Discount on All Firmware &middot; Use Code</span>
          <button type="button" className="el-promo-code" onClick={copyCoupon} title="Click to copy 10LAB">
            {couponText}
          </button>
        </div>
      </div>

      <header className="el-header">
        <div className="el-container el-header-inner">
          <Link href="/" className="el-brand">
            <img src="/assets/logo.png" alt="Expert Lab" className="el-brand-logo" width={28} height={28} />
            <span>Expert Lab</span>
          </Link>

          <nav className="el-nav" aria-label="Primary navigation">
            <Link href="/" className={`el-nav-link ${pathname === '/' ? 'active' : ''}`}>Catalog</Link>
            <Link href="/tools" className={`el-nav-link ${pathname === '/tools' ? 'active' : ''}`}>Tools</Link>
            <Link href="/sensors" className={`el-nav-link ${pathname === '/sensors' ? 'active' : ''}`}>Sensors</Link>
            <Link href="/software" className={`el-nav-link ${pathname === '/software' ? 'active' : ''}`}>Software</Link>
            <Link href="/upload" className={`el-nav-link ${pathname === '/upload' ? 'active' : ''}`}>Upload</Link>
            <Link href="/how-it-works" className={`el-nav-link ${pathname === '/how-it-works' ? 'active' : ''}`}>How It Works</Link>
          </nav>

          <div className="el-header-search-wrap">
            <span className="el-header-search-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <input
              type="search"
              className="el-header-search-input"
              placeholder="Quick search PCB / MCU..."
              aria-label="Quick search firmware"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
            />
            {headerQuery.trim().length >= 2 && (
              <div className="el-mini-suggest" role="listbox" style={{ display: 'block' }}>
                {headerMatches.length === 0 ? (
                  <div style={{ padding: '12px 14px', fontSize: 13, color: 'var(--el-muted)' }}>
                    No matching files for &ldquo;{headerQuery.trim()}&rdquo;
                  </div>
                ) : (
                  headerMatches.map((item) => (
                    <Link key={item.id} href={item.url} className="el-suggest-item" role="option">
                      <div style={{ minWidth: 0 }}>
                        <span className="el-suggest-title">{item.title}</span>
                        <span className="el-suggest-meta">{item.brand} · {item.mcu}</span>
                      </div>
                      <span className="el-suggest-price">.{item.fileFormat}</span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="el-header-actions">
            <button
              type="button"
              className="el-header-search-btn"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Search firmware"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>

            <button type="button" className="el-header-cart-btn" onClick={openCart} aria-label="Open cart">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span className="el-cart-badge">{cart.length}</span>
            </button>

            <div className="el-user-menu-wrap">
              <button
                type="button"
                className="el-header-user-btn"
                onClick={() => setUserDropdownOpen((v) => !v)}
                aria-label="Account menu"
                aria-expanded={userDropdownOpen}
              >
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>
              {userDropdownOpen && (
                <div className="el-user-dropdown" role="menu" style={{ display: 'block' }}>
                  {userName ? (
                    <>
                      <div className="el-user-dropdown-head">{userName}</div>
                      <Link href="/my-account" className="el-user-dropdown-item" role="menuitem">My Account</Link>
                    </>
                  ) : (
                    <>
                      <Link href="/my-account" className="el-user-dropdown-item" role="menuitem">Login</Link>
                      <Link href="/my-account?mode=register" className="el-user-dropdown-item" role="menuitem">Create Account</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="el-hamburger-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      <div
        className={`el-overlay el-search-overlay ${mobileSearchOpen ? 'open is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!mobileSearchOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMobileSearchOpen(false);
        }}
      >
        <div className="el-search-overlay-card">
          <div className="el-search-overlay-bar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              className="el-search-overlay-input"
              placeholder="Search PCB, MCU, brand..."
              value={overlayQuery}
              onChange={(e) => setOverlayQuery(e.target.value)}
              autoFocus={mobileSearchOpen}
            />
            <button type="button" className="el-close-btn" onClick={() => setMobileSearchOpen(false)} aria-label="Close search">
              &times;
            </button>
          </div>
          {overlayQuery.trim().length >= 2 && (
            <div className="el-mini-suggest el-overlay-suggest" role="listbox" style={{ display: 'block' }}>
              {overlayMatches.length === 0 ? (
                <div style={{ padding: '12px 14px', fontSize: 13, color: 'var(--el-muted)' }}>
                  No matching files for &ldquo;{overlayQuery.trim()}&rdquo;
                </div>
              ) : (
                overlayMatches.map((item) => (
                  <Link key={item.id} href={item.url} className="el-suggest-item" role="option">
                    <div style={{ minWidth: 0 }}>
                      <span className="el-suggest-title">{item.title}</span>
                      <span className="el-suggest-meta">{item.brand} · {item.mcu}</span>
                    </div>
                    <span className="el-suggest-price">.{item.fileFormat}</span>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        className={`el-drawer-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />
      <aside className={`el-mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label="Mobile navigation" aria-hidden={!mobileMenuOpen}>
        <div className="el-drawer-header">
          <span className="el-brand">
            <img src="/assets/logo.png" alt="Expert Lab" className="el-brand-logo" width={32} height={32} />
            <span>Expert Lab</span>
          </span>
          <button type="button" className="el-close-btn" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
            &times;
          </button>
        </div>
        <nav className="el-mobile-nav-list" aria-label="Mobile menu">
          <Link href="/" className={`el-mobile-nav-link ${pathname === '/' ? 'active' : ''}`}>Catalog</Link>
          <Link href="/tools" className={`el-mobile-nav-link ${pathname === '/tools' ? 'active' : ''}`}>PCB Tools</Link>
          <Link href="/sensors" className={`el-mobile-nav-link ${pathname === '/sensors' ? 'active' : ''}`}>Sensor Values</Link>
          <Link href="/software" className={`el-mobile-nav-link ${pathname === '/software' ? 'active' : ''}`}>Software</Link>
          <Link href="/upload" className={`el-mobile-nav-link ${pathname === '/upload' ? 'active' : ''}`}>Upload</Link>
          <Link href="/how-it-works" className={`el-mobile-nav-link ${pathname === '/how-it-works' ? 'active' : ''}`}>How It Works</Link>
        </nav>
        <div className="el-mobile-nav-footer">
          <Link href="/my-account" className="el-btn el-btn-primary" style={{ width: '100%' }}>
            {userName ? 'My Account' : 'Login'}
          </Link>
        </div>
      </aside>
    </>
  );
}
