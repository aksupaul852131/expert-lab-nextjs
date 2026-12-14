'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { FirmwareItem } from '@/lib/types';
import McuChipSvg from './McuChipSvg';
import { useCart } from './CartContext';

const STAR_ROWS = [
  ['VOLTAS', 'LLOYD', 'BLUESTAR', 'CARRIER', 'DAIKIN', 'OGENRAL', 'SAMSUNG', 'LG', 'PANASONIC', 'GODREJ', 'HITACHI', 'HAIER'],
  ['WHIRLPOOL', 'IFB', 'BOSCH', 'SIEMENS', 'TOSHIBA', 'MITSUBISHI', 'MIDEA', 'JACK', 'JUKI', 'BROTHER', 'SINGER', 'USHA'],
];

function badgeClass(catSlug: string) {
  return catSlug === 'eeprom-data' ? 'el-badge-eeprom' : 'el-badge-mcu';
}

export default function CatalogExplorer({ catalog }: { catalog: FirmwareItem[] }) {
  const searchParams = useSearchParams();
  const { cart, addToCart } = useCart();

  const initialCat = searchParams.get('cat') === 'eeprom-data' ? 'eeprom-data' : 'mcu-data';
  const [activeCat, setActiveCat] = useState<'mcu-data' | 'eeprom-data'>(initialCat);
  const [activeBrand, setActiveBrand] = useState('all');
  const [activeChip, setActiveChip] = useState('all');
  const [activeFormat, setActiveFormat] = useState('all');
  const [draftCat, setDraftCat] = useState<'mcu-data' | 'eeprom-data'>(initialCat);
  const [draftBrand, setDraftBrand] = useState('all');
  const [draftChip, setDraftChip] = useState('all');
  const [draftFormat, setDraftFormat] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [brandScrollX, setBrandScrollX] = useState(0);
  const brandsSectionRef = useRef<HTMLElement | null>(null);
  const perPage = 12;

  useEffect(() => {
    const c = searchParams.get('cat');
    if (c === 'eeprom-data' || c === 'mcu-data') {
      setActiveCat(c);
      setCurrentPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    let rafId = 0;
    const updateScrollSync = () => {
      rafId = 0;
      const el = brandsSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh - rect.top) / (vh + rect.height);
      const clamped = Math.max(0, Math.min(1, raw));
      // Scroll down -> moves right (+); Scroll up -> moves left (-)
      const offset = Number(((clamped - 0.5) * 180).toFixed(1));
      setBrandScrollX(offset);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollSync);
      }
    };

    updateScrollSync();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!els.length) return;
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-inview'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const brands = useMemo(() => [...new Set(catalog.map((i) => i.brand).filter(Boolean))].sort(), [catalog]);
  const chips = useMemo(() => [...new Set(catalog.map((i) => i.mcu).filter(Boolean))].sort(), [catalog]);

  const filtered = useMemo(() => {
    return catalog.filter((item) => {
      if (item.catSlug !== activeCat) return false;
      if (activeBrand !== 'all' && item.brand !== activeBrand) return false;
      if (activeChip !== 'all' && item.mcu !== activeChip) return false;
      if (activeFormat !== 'all' && item.fileFormat.toUpperCase() !== activeFormat) return false;
      return true;
    });
  }, [catalog, activeCat, activeBrand, activeChip, activeFormat]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const slice = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return catalog
      .filter((item) => `${item.brand} ${item.title} ${item.mcu} ${item.family} ${item.fileName}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [catalog, searchQuery]);

  const pageNumbers = useMemo(() => {
    const pages: (number | '...')[] = [];
    const start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages, start + 3);
    const adjStart = Math.max(1, end - 3);
    if (adjStart > 1) {
      pages.push(1);
      if (adjStart > 2) pages.push('...');
    }
    for (let p = adjStart; p <= end; p++) pages.push(p);
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  }, [currentPage, totalPages]);

  const openFilters = () => {
    setDraftCat(activeCat);
    setDraftBrand(activeBrand);
    setDraftChip(activeChip);
    setDraftFormat(activeFormat);
    setFilterOpen(true);
  };

  return (
    <main>
      <section className="el-hero-center">
        <div className="el-container el-hero-center-inner">
          <div className="el-hero-copy">
            <h1>Search <span className="el-hero-accent">Firmware</span></h1>
            <p className="el-hero-subline">Verified EEPROM dumps &amp; MCU hex files by board or chip.</p>

            <div className="el-hero-features">
              <span className="el-hero-feat">
                <span className="el-feat-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                </span>
                <span>Verified Files</span>
              </span>
              <span className="el-hero-feat">
                <span className="el-feat-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
                </span>
                <span>Multi-Brand</span>
              </span>
              <span className="el-hero-feat">
                <span className="el-feat-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
                </span>
                <span>Fast Search</span>
              </span>
            </div>
          </div>

          <div className="el-google-search-wrap">
            <div className="el-google-search-bar">
              <span className="el-search-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
              </span>
              <input
                type="search"
                className="el-google-search-input"
                placeholder="Search VOLTAS, LLOYD, TMS320F28023, 24C16, PCB model..."
                aria-label="Search firmware"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchQuery('');
                }}
              />
              <button type="button" className="el-adv-trigger" onClick={openFilters} aria-haspopup="dialog" title="Advanced filters">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" /></svg>
                <span>Filters</span>
              </button>
            </div>

            {searchQuery.trim().length >= 2 && (
              <div className="el-search-suggest" role="listbox" style={{ display: 'block' }}>
                {searchMatches.length === 0 ? (
                  <div style={{ padding: '14px 18px', fontSize: '13.5px', color: 'var(--el-muted)' }}>
                    No matching files for &ldquo;{searchQuery.trim()}&rdquo;
                  </div>
                ) : (
                  searchMatches.map((item) => (
                    <Link key={item.id} href={item.url} className="el-suggest-item" role="option">
                      <div style={{ minWidth: 0 }}>
                        <span className="el-suggest-title">{item.title}</span>
                        <span className="el-suggest-meta">{item.brand} · {item.mcu} · .{item.fileFormat}</span>
                      </div>
                      <span className="el-suggest-price">.{item.fileFormat}</span>
                    </Link>
                  ))
                )}
              </div>
            )}

            <div className="el-chips-row">
              <button
                type="button"
                className={`el-pill ${activeCat === 'mcu-data' ? 'active' : ''}`}
                onClick={() => { setActiveCat('mcu-data'); setCurrentPage(1); }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" /></svg>
                <span>MCU Data</span>
              </button>
              <button
                type="button"
                className={`el-pill ${activeCat === 'eeprom-data' ? 'active' : ''}`}
                onClick={() => { setActiveCat('eeprom-data'); setCurrentPage(1); }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>
                <span>EEPROM Data</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="el-container el-catalog-section">
        <div className="el-catalog-bar">
          <span className="el-catalog-label">Select here</span>
          <div className="el-view-switch" role="group" aria-label="View mode">
            <button
              type="button"
              className={`el-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              title="Grid view"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
            </button>
            <button
              type="button"
              className={`el-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              aria-label="List view"
              title="List view"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
            </button>
          </div>
        </div>

        <div id="elCatalogGrid" className={`el-catalog-grid ${viewMode === 'list' ? 'is-list' : ''}`}>
          {slice.length === 0 ? (
            <div className="el-empty-state" style={{ gridColumn: '1/-1' }}>
              <h3>No matching firmware found</h3>
              <p style={{ margin: '8px 0 0', color: 'var(--el-muted)' }}>
                Try clearing filters or searching another Brand, PCB model, or MCU part number.
              </p>
            </div>
          ) : (
            slice.map((item, idx) => {
              const filesCount = Array.isArray(item.filesIncluded) ? item.filesIncluded.length : 1;
              const delayMs = Math.min(idx, 15) * 38;
              return (
                <article key={item.id} className="el-card el-animate-in" style={{ animationDelay: `${delayMs}ms` }}>
                  <Link href={item.url} className="el-card-thumb">
                    <span className={`el-card-badge ${badgeClass(item.catSlug)}`}>{item.category}</span>
                    <span className="el-card-ext">.{item.fileFormat}</span>
                    <McuChipSvg mcu={item.mcu} uid={item.id} size="md" />
                  </Link>
                  <div className="el-card-body el-card-body-row">
                    <div className="el-card-main">
                      <div className="el-card-board">{item.brand}</div>
                      <h2 className="el-card-title">
                        <Link href={item.url}>{item.title}</Link>
                      </h2>
                      <div className="el-card-specs">
                        <span className="el-spec-tag">{item.mcu}</span>
                        <span className="el-spec-tag">{item.family}</span>
                        <span className="el-spec-tag">{filesCount} file{filesCount > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`el-btn el-btn-outline el-btn-icon el-card-cart-btn ${cart.some((c) => c.id === item.id) ? 'is-added' : ''}`}
                      onClick={() => {
                        const alreadyInCart = cart.some((c) => c.id === item.id);
                        addToCart(item, alreadyInCart ? 0 : 460);
                      }}
                      aria-label={cart.some((c) => c.id === item.id) ? 'In Cart' : 'Add to Cart'}
                      title={cart.some((c) => c.id === item.id) ? 'In Cart' : 'Add to Cart'}
                    >
                      {cart.some((c) => c.id === item.id) ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M1 1h4l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H16" /><path d="M12 3v6M9 6h6" /></svg>
                      )}
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <nav className="el-pagination" aria-label="Catalog pagination">
            <button
              type="button"
              className="el-page-btn"
              disabled={currentPage === 1}
              onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              aria-label="Previous page"
            >
              &lsaquo;
            </button>
            {pageNumbers.map((p, idx) =>
              p === '...' ? (
                <span key={`dots-${idx}`} className="el-page-dots">&hellip;</span>
              ) : (
                <button
                  key={p}
                  type="button"
                  className={`el-page-btn ${p === currentPage ? 'active' : ''}`}
                  onClick={() => { setCurrentPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                >
                  {p}
                </button>
              )
            )}
            <button
              type="button"
              className="el-page-btn"
              disabled={currentPage === totalPages}
              onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              aria-label="Next page"
            >
              &rsaquo;
            </button>
          </nav>
        )}

        <div className="el-upload-cta el-reveal" data-reveal>
          <div>
            <h2>Have a verified EEPROM or MCU dump?</h2>
            <p>Share your tested firmware file with Expert Lab technicians.</p>
          </div>
          <Link href="/upload" className="el-btn el-btn-primary">Upload Firmware</Link>
        </div>

        <section className="el-home-tools-section el-reveal" data-reveal aria-label="Technician Tools and Sensor Values">
          <div className="el-appliance-head">
            <h2>Technician Bench Tools &amp; Sensors</h2>
            <p>Interactive visual calculators and brand-wise @25°C NTC sensor values for PCB repair.</p>
          </div>
          <div className="el-home-tools-grid">
            <Link href="/tools" className="el-home-tool-card">
              <div className="el-home-tool-icon" aria-hidden="true">
                <svg viewBox="0 0 120 44" width="96" height="36">
                  <rect x="4" y="19" width="20" height="6" rx="2" fill="#94a3b8" />
                  <rect x="96" y="19" width="20" height="6" rx="2" fill="#94a3b8" />
                  <path d="M22,11 C22,7 26,5 32,5 L88,5 C94,5 98,7 98,11 L98,33 C98,37 94,39 88,39 L32,39 C26,39 22,37 22,33 Z" fill="#ebd2a0" stroke="#b0915a" strokeWidth="1.5" />
                  <rect x="34" y="6" width="7" height="32" rx="1" fill="#eab308" />
                  <rect x="48" y="6" width="7" height="32" rx="1" fill="#7c3aed" />
                  <rect x="62" y="6" width="7" height="32" rx="1" fill="#dc2626" />
                  <rect x="80" y="6" width="7" height="32" rx="1" fill="#d4af37" />
                </svg>
              </div>
              <div className="el-home-tool-body">
                <span className="el-adm-brand-tag">4 Visual Tools</span>
                <h3>PCB Technician Tools</h3>
                <p>Resistor Color Code, SMD Decoder, Comparator Simulator &amp; Voltage Divider.</p>
                <span className="el-home-tool-cta">Browse Tools &rarr;</span>
              </div>
            </Link>

            <Link href="/sensors" className="el-home-tool-card">
              <div className="el-home-tool-icon" aria-hidden="true">
                <svg viewBox="0 0 110 48" width="90" height="40">
                  <rect x="8" y="6" width="94" height="36" rx="6" fill="#0f3518" stroke="#16a34a" strokeWidth="1.5" />
                  <circle cx="30" cy="24" r="9" fill="#86efac" opacity="0.9" />
                  <text x="68" y="28" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="800" fontFamily="monospace">@25°C</text>
                </svg>
              </div>
              <div className="el-home-tool-body">
                <span className="el-adm-brand-tag">Brand-Wise NTC</span>
                <h3>Inverter AC Sensor Values</h3>
                <p>Verified @25°C sensor resistance &amp; connector wire colors by AC brand.</p>
                <span className="el-home-tool-cta">Browse Sensors &rarr;</span>
              </div>
            </Link>
          </div>
        </section>

        <section className="el-appliance-section el-reveal" data-reveal aria-label="Supported Appliances">
          <div className="el-appliance-head">
            <h2>Appliance PCB Coverage</h2>
            <p>Firmware &amp; EEPROM solutions across major home &amp; industrial appliance boards.</p>
          </div>
          <div className="el-appliance-grid">
            <a href="#elCatalogGrid" className="el-app-card el-app-ac">
              <div className="el-app-icon" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="10" rx="2" /><path d="M6 15v2M18 15v2M6 19h12M6 9h12" /></svg>
              </div>
              <h3>Air Conditioner</h3>
              <p>Inverter ODU &amp; IDU PCBs</p>
            </a>

            <a href="#elCatalogGrid" className="el-app-card el-app-fridge">
              <div className="el-app-icon" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="5" y1="10" x2="19" y2="10" /><line x1="9" y1="6" x2="9" y2="7" /><line x1="9" y1="14" x2="9" y2="16" /></svg>
              </div>
              <h3>Refrigerator</h3>
              <p>Inverter &amp; Mainboard PCBs</p>
            </a>

            <a href="#elCatalogGrid" className="el-app-card el-app-washer">
              <div className="el-app-icon" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="2" width="18" height="20" rx="2" /><circle cx="12" cy="13" r="5" /><path d="M7 6h2M15 6h2" /></svg>
              </div>
              <h3>Washing Machine</h3>
              <p>Motor Driver &amp; Control PCBs</p>
            </a>

            <a href="#elCatalogGrid" className="el-app-card el-app-sewing">
              <div className="el-app-icon" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19h16" /><path d="M18 19V7a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v4h4" /><path d="M8 11v4" /><circle cx="15" cy="9" r="1" /></svg>
              </div>
              <h3>Sewing Machine</h3>
              <p>Servo Motor &amp; Needle PCBs</p>
            </a>
          </div>
        </section>

        <section ref={brandsSectionRef} className="el-brands-bubble-section el-reveal" data-reveal aria-label="Available Brands">
          <div className="el-appliance-head" style={{ textAlign: 'center' }}>
            <h2>Supported Brands</h2>
            <p>Verified PCB &amp; controller firmware across major appliance manufacturers.</p>
          </div>
          <div className="el-star-cluster">
            {STAR_ROWS.map((row, rowIdx) => {
              const rowX = rowIdx === 1 ? brandScrollX + 55 : brandScrollX;
              return (
                <div
                  key={rowIdx}
                  className="el-star-row"
                  style={{
                    transform: `translate3d(${rowX}px, 0, 0)`,
                    transition: 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'transform',
                  }}
                >
                  {row.map((brandName, colIdx) => {
                    const dist = Math.abs(colIdx - 5.5);
                    const variant = dist <= 1.6 ? 'el-gbubble-high' : dist <= 3.6 ? 'el-gbubble-mid' : 'el-gbubble-low';
                    return (
                      <span
                        key={brandName}
                        className={`el-brand-text-bubble ${variant}`}
                      >
                        <span>{brandName}</span>
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>
      </section>

      {/* Filter Card Modal Popup */}
      <div
        className={`el-overlay ${filterOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="elFilterTitle"
        aria-hidden={!filterOpen}
        onClick={(e) => {
          if (e.target === e.currentTarget) setFilterOpen(false);
        }}
      >
        <div className="el-modal">
          <div className="el-modal-header">
            <h3 id="elFilterTitle">Filter Firmware</h3>
            <button type="button" className="el-close-btn" onClick={() => setFilterOpen(false)} aria-label="Close filters">
              &times;
            </button>
          </div>
          <div className="el-modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="el-form-group">
                <label htmlFor="elFilterCat">Category</label>
                <select id="elFilterCat" className="el-input" value={draftCat} onChange={(e) => setDraftCat(e.target.value as 'mcu-data' | 'eeprom-data')}>
                  <option value="mcu-data">MCU Data</option>
                  <option value="eeprom-data">EEPROM Data</option>
                </select>
              </div>

              <div className="el-form-group">
                <label htmlFor="elFilterBrand">Brand</label>
                <select id="elFilterBrand" className="el-input" value={draftBrand} onChange={(e) => setDraftBrand(e.target.value)}>
                  <option value="all">All Brands</option>
                  {brands.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div className="el-form-group">
                <label htmlFor="elFilterChip">MCU / IC Chip</label>
                <select id="elFilterChip" className="el-input" value={draftChip} onChange={(e) => setDraftChip(e.target.value)}>
                  <option value="all">All MCUs</option>
                  {chips.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="el-form-group">
                <label htmlFor="elFilterFormat">File Format</label>
                <select id="elFilterFormat" className="el-input" value={draftFormat} onChange={(e) => setDraftFormat(e.target.value)}>
                  <option value="all">All Formats</option>
                  <option value="BIN">.BIN</option>
                  <option value="HEX">.HEX</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 8 }}>
              <button
                type="button"
                className="el-reset-link"
                onClick={() => {
                  setDraftCat('mcu-data');
                  setDraftBrand('all');
                  setDraftChip('all');
                  setDraftFormat('all');
                  setActiveCat('mcu-data');
                  setActiveBrand('all');
                  setActiveChip('all');
                  setActiveFormat('all');
                  setCurrentPage(1);
                  setFilterOpen(false);
                }}
              >
                Clear all filters
              </button>
              <button
                type="button"
                className="el-btn el-btn-primary"
                onClick={() => {
                  setActiveCat(draftCat);
                  setActiveBrand(draftBrand);
                  setActiveChip(draftChip);
                  setActiveFormat(draftFormat);
                  setCurrentPage(1);
                  setFilterOpen(false);
                }}
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
