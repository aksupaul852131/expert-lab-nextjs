'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { FirmwareItem } from '@/lib/types';
import McuChipSvg from './McuChipSvg';
import { useCart } from './CartContext';

const TOP_ROW_BRANDS = [
  { name: 'Voltas', tier: 'is-low' },
  { name: 'LG', tier: 'is-mid' },
  { name: 'Daikin', tier: 'is-high' },
  { name: 'Bluestar', tier: 'is-peak' },
  { name: 'Samsung', tier: 'is-peak' },
  { name: 'Haier', tier: 'is-high' },
  { name: 'Godrej', tier: 'is-mid' },
  { name: 'Whirlpool', tier: 'is-low' },
];

const BOTTOM_ROW_BRANDS = [
  { name: 'IFB', tier: 'is-low' },
  { name: 'Lloyd', tier: 'is-mid' },
  { name: 'Panasonic', tier: 'is-high' },
  { name: 'Hitachi', tier: 'is-peak' },
  { name: 'Mitsubishi', tier: 'is-peak' },
  { name: 'Carrier', tier: 'is-high' },
  { name: 'O General', tier: 'is-mid' },
  { name: 'Juki', tier: 'is-mid' },
  { name: 'Brother', tier: 'is-low' },
  { name: 'Singer', tier: 'is-low' },
];

function badgeClass(catSlug: string) {
  return catSlug === 'eeprom-data' ? 'el-badge-eeprom' : 'el-badge-mcu';
}

export default function CatalogExplorer({ catalog }: { catalog: FirmwareItem[] }) {
  const searchParams = useSearchParams();
  const { addToCart } = useCart();

  const initialCat = searchParams.get('cat') === 'eeprom-data' ? 'eeprom-data' : 'mcu-data';
  const [activeCat, setActiveCat] = useState<'mcu-data' | 'eeprom-data'>(initialCat);
  const [activeBrand, setActiveBrand] = useState('all');
  const [activeChip, setActiveChip] = useState('all');
  const [activeFormat, setActiveFormat] = useState('all');
  const [draftBrand, setDraftBrand] = useState('all');
  const [draftChip, setDraftChip] = useState('all');
  const [draftFormat, setDraftFormat] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [twinkleIdx, setTwinkleIdx] = useState(-1);
  const perPage = 12;

  useEffect(() => {
    const c = searchParams.get('cat');
    if (c === 'eeprom-data' || c === 'mcu-data') {
      setActiveCat(c);
      setCurrentPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    const total = TOP_ROW_BRANDS.length + BOTTOM_ROW_BRANDS.length;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const next = Math.floor(Math.random() * total);
      setTwinkleIdx(next);
      timer = setTimeout(tick, 700 + Math.random() * 900);
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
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
    setDraftBrand(activeBrand);
    setDraftChip(activeChip);
    setDraftFormat(activeFormat);
    setFilterOpen(true);
  };

  return (
    <>
      {/* Hero Search Section */}
      <section className="el-hero-center">
        <div className="el-hero-bg-art" aria-hidden="true">
          <svg viewBox="0 0 1200 420" fill="none" preserveAspectRatio="xMidYMid slice">
            <defs>
              <radialGradient id="elHeroGlow" cx="76%" cy="46%" r="48%">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#051109" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1200" height="420" fill="url(#elHeroGlow)" />
            <g stroke="#22c55e" strokeOpacity="0.22" strokeWidth="1.6" strokeLinecap="round">
              <path d="M680 120 H830 L855 145 H880" />
              <path d="M640 165 H880" />
              <path d="M670 210 H880" />
              <path d="M690 255 H835 L860 235 H880" />
              <path d="M1060 145 H1180" />
              <path d="M1060 190 H1200" />
              <path d="M1060 235 H1175" />
            </g>
            <g transform="translate(880, 108)">
              <rect x="0" y="0" width="180" height="180" rx="18" fill="#091a0f" stroke="#4ade80" strokeOpacity="0.45" strokeWidth="2" />
              <rect x="18" y="18" width="144" height="144" rx="12" fill="#0d2616" stroke="#86efac" strokeOpacity="0.28" strokeWidth="1.5" />
              <text x="90" y="96" textAnchor="middle" fill="#86efac" fontFamily="JetBrains Mono, monospace" fontSize="28" fontWeight="800" letterSpacing="2">MCU</text>
            </g>
          </svg>
        </div>

        <div className="el-container el-hero-center-inner">
          <div className="el-hero-copy">
            <span className="el-hero-kicker">Firmware Database</span>
            <h1>Search <span className="el-hero-accent">Firmware</span></h1>
            <p>Verified EEPROM dumps &amp; MCU hex files by board or chip.</p>

            <div className="el-hero-highlights">
              <span className="el-hero-highlight-pill">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                Verified Files
              </span>
              <span className="el-hero-highlight-pill">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
                Multi-Brand
              </span>
              <span className="el-hero-highlight-pill">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
                Fast Search
              </span>
            </div>
          </div>

          <div className="el-google-search-wrap">
            <div className="el-google-search-bar">
              <span className="el-search-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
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
              <button type="button" className="el-adv-trigger" onClick={openFilters}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /></svg>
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
          </div>

          <div className="el-filter-pills" role="tablist" aria-label="Firmware categories">
            <button
              type="button"
              className={`el-pill ${activeCat === 'mcu-data' ? 'active' : ''}`}
              onClick={() => { setActiveCat('mcu-data'); setCurrentPage(1); }}
              role="tab"
              aria-selected={activeCat === 'mcu-data'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" /></svg>
              <span>MCU Data</span>
            </button>
            <button
              type="button"
              className={`el-pill ${activeCat === 'eeprom-data' ? 'active' : ''}`}
              onClick={() => { setActiveCat('eeprom-data'); setCurrentPage(1); }}
              role="tab"
              aria-selected={activeCat === 'eeprom-data'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>
              <span>EEPROM Data</span>
            </button>
          </div>
        </div>
      </section>

      <main className="el-main">
        <div className="el-container">
          <div className="el-grid-toolbar">
            <h2 className="el-grid-heading">Select here</h2>
            <div className="el-view-switch" role="group" aria-label="View mode">
              <button
                type="button"
                className={`el-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                title="Grid view"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
              </button>
              <button
                type="button"
                className={`el-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
                title="List view"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
              </button>
            </div>
          </div>

          {slice.length === 0 ? (
            <div className="el-catalog-grid">
              <div className="el-empty-state" style={{ gridColumn: '1/-1' }}>
                <h3>No matching firmware found</h3>
                <p style={{ margin: '8px 0 0', color: 'var(--el-muted)' }}>
                  Try clearing filters or searching another Brand, PCB model, or MCU part number.
                </p>
              </div>
            </div>
          ) : (
            <div className={`el-catalog-grid ${viewMode === 'list' ? 'is-list' : ''}`}>
              {slice.map((item, idx) => {
                const filesCount = Array.isArray(item.filesIncluded) ? item.filesIncluded.length : 1;
                const delayMs = Math.min(idx, 15) * 38;
                return (
                  <article key={item.id} className="el-card el-animate-in" style={{ animationDelay: `${delayMs}ms` }}>
                    <Link href={item.url} className="el-card-thumb">
                      <span className={`el-card-badge ${badgeClass(item.catSlug)}`}>{item.category}</span>
                      <span className="el-card-ext">.{item.fileFormat}</span>
                      <McuChipSvg mcu={item.mcu} uid={item.id} size="md" />
                    </Link>
                    <div className="el-card-body">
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
                      <div className="el-card-footer">
                        <Link href={item.url} className="el-btn el-btn-primary el-card-detail-btn">
                          <span>View Details</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                        </Link>
                        <div className="el-card-actions">
                          <button
                            type="button"
                            className="el-btn el-btn-outline el-btn-icon"
                            onClick={() => addToCart(item)}
                            aria-label="Add to Cart"
                            title="Add to Cart"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M1 1h4l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H16" /><path d="M12 3v6M9 6h6" /></svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="el-pagination" aria-label="Firmware pagination">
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

          {/* Supported Brands 2-Row Staggered Bubbles */}
          <section className="el-brands-bubble-section" aria-label="Supported Brands">
            <div className="el-brands-bubble-head">
              <h2>Supported Brands</h2>
              <p>Verified PCB &amp; controller firmware across major appliance manufacturers.</p>
            </div>
            <div className="el-brands-twinkle-wrap">
              <div className="el-brands-row el-brands-row-top">
                {TOP_ROW_BRANDS.map((b, i) => (
                  <span key={b.name} className={`el-brand-text-bubble ${b.tier} ${twinkleIdx === i ? 'is-twinkling' : ''}`}>
                    {b.name}
                  </span>
                ))}
              </div>
              <div className="el-brands-row el-brands-row-bottom">
                {BOTTOM_ROW_BRANDS.map((b, i) => (
                  <span
                    key={b.name}
                    className={`el-brand-text-bubble ${b.tier} ${twinkleIdx === TOP_ROW_BRANDS.length + i ? 'is-twinkling' : ''}`}
                  >
                    {b.name}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Appliance Categories */}
          <section className="el-appliances-section" aria-label="Supported Appliances">
            <div className="el-appliances-grid">
              <div className="el-appliance-card el-app-ac">
                <div className="el-appliance-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="10" rx="2" /><line x1="6" y1="10" x2="18" y2="10" /><path d="M7 18c0-1.5 1-2 1-3M12 19c0-1.5 1-2 1-3M17 18c0-1.5 1-2 1-3" /></svg>
                </div>
                <h3>Air Conditioner</h3>
                <p>Inverter IDU, ODU &amp; BLDC motor PCB dumps</p>
              </div>

              <div className="el-appliance-card el-app-fridge">
                <div className="el-appliance-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="5" y1="10" x2="19" y2="10" /><line x1="9" y1="6" x2="9" y2="7" /><line x1="9" y1="14" x2="9" y2="16" /></svg>
                </div>
                <h3>Refrigerator</h3>
                <p>Single &amp; double door inverter compressor PCBs</p>
              </div>

              <div className="el-appliance-card el-app-washer">
                <div className="el-appliance-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="2" width="18" height="20" rx="2" /><circle cx="12" cy="13" r="5" /><circle cx="12" cy="13" r="2" /><line x1="7" y1="6" x2="7.01" y2="6" /><line x1="11" y1="6" x2="11.01" y2="6" /></svg>
                </div>
                <h3>Washing Machine</h3>
                <p>Front-load &amp; top-load inverter control boards</p>
              </div>

              <div className="el-appliance-card el-app-sewing">
                <div className="el-appliance-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18h18" /><path d="M5 18V9a3 3 0 0 1 3-3h10v6h-5v6" /><line x1="15" y1="12" x2="15" y2="16" /><circle cx="18" cy="9" r="1" /></svg>
                </div>
                <h3>Sewing Machine</h3>
                <p>Industrial servo motor &amp; stitch controller boards</p>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Filter Modal Popup */}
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
            <div className="el-modal-grid">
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
                  setDraftBrand('all');
                  setDraftChip('all');
                  setDraftFormat('all');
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
    </>
  );
}
