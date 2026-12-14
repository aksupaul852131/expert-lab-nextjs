import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getFirmwareByKeyAsync, getPublicCatalogItemsAsync, getRelatedFirmware, stripPrivateFileUrls } from '@/lib/catalog';
import McuChipSvg from '@/components/McuChipSvg';
import FirmwareDetailActions from '@/components/FirmwareDetailActions';
import RelatedCardFooter from '@/components/RelatedCardFooter';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ brand: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getFirmwareByKeyAsync(slug);
  if (!item) return { title: 'Firmware Not Found — Expert Lab' };
  const title = `${item.brand} ${item.title} (${item.mcu}) — Expert Lab`;
  const description = `${item.brand} ${item.title} (${item.mcu}) — ${item.rawCategory} verified archive files for PCB repair.`;
  return {
    title,
    description,
    alternates: { canonical: item.url },
    openGraph: {
      title,
      description,
      url: item.url,
      type: 'article',
    },
  };
}

export default async function FirmwareDetailPage({ params }: { params: Promise<{ brand: string; slug: string }> }) {
  const { slug } = await params;
  const rawItem = await getFirmwareByKeyAsync(slug);
  if (!rawItem) notFound();
  const item = stripPrivateFileUrls([rawItem])[0];

  const allItems = await getPublicCatalogItemsAsync();
  const mcuCount = allItems.filter((x) => x.catSlug === 'mcu-data').length;
  const eepromCount = allItems.filter((x) => x.catSlug === 'eeprom-data').length;
  const related = getRelatedFirmware(item, 4);

  const badgeClass = item.catSlug === 'eeprom-data' ? 'el-badge-eeprom' : 'el-badge-mcu';
  const mrp = item.priceInr <= 150 ? 249 : item.priceInr <= 350 ? 599 : 1199;
  const offPct = Math.round(((mrp - item.priceInr) / mrp) * 100);

  return (
    <main className="el-single-page">
      <div className="el-container">
        <nav className="el-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Catalog</Link>
          <span>/</span>
          <span>{item.brand}</span>
          <span>/</span>
          <span className="el-breadcrumb-current">{item.title}</span>
        </nav>

        <div className="el-single-grid">
          <div className="el-single-left">
            <div className="el-single-hero-card">
              <span className={`el-card-badge ${badgeClass}`}>{item.category}</span>
              <span className="el-card-ext">.{item.fileFormat}</span>
              <McuChipSvg mcu={item.mcu} uid={item.id} size="lg" />
            </div>

            <div className="el-single-section">
              <h2>Technical Specifications</h2>
              <div className="el-spec-table">
                <div className="el-spec-row">
                  <span>Brand</span>
                  <strong>{item.brand}</strong>
                </div>
                <div className="el-spec-row">
                  <span>MCU / IC Part Number</span>
                  <strong>{item.mcu}</strong>
                </div>
                <div className="el-spec-row">
                  <span>MCU Family</span>
                  <strong>{item.family}</strong>
                </div>
                <div className="el-spec-row">
                  <span>Category</span>
                  <strong>{item.rawCategory}</strong>
                </div>
              </div>
            </div>

            <div className="el-single-section">
              <div className="el-pkg-head">
                <h2>Included Package Files</h2>
                <span className="el-pkg-count">
                  {item.filesIncluded.length} {item.filesIncluded.length > 1 ? 'files' : 'file'}
                </span>
              </div>
              <div className="el-pkg-list">
                {item.filesIncluded.map((f, idx) => {
                  const ext = (f.name.split('.').pop() || item.fileFormat || 'BIN').toUpperCase();
                  const roleCls = f.label.toLowerCase().includes('eeprom')
                    ? 'is-eeprom'
                    : f.label.toLowerCase().includes('ccxml') || f.label.toLowerCase().includes('config')
                    ? 'is-config'
                    : 'is-flash';
                  return (
                    <div key={idx} className="el-pkg-file-row">
                      <div className={`el-pkg-file-icon ${roleCls}`} aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="8" y1="13" x2="16" y2="13" />
                          <line x1="8" y1="17" x2="13" y2="17" />
                        </svg>
                      </div>
                      <div className="el-pkg-file-info">
                        <div className="el-pkg-file-role">{f.label}</div>
                        <div className="el-pkg-file-name" title={f.name}>{f.name}</div>
                      </div>
                      <span className="el-pkg-file-ext">.{ext}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="el-single-sidebar">
            <div className="el-buy-card">
              <div className="el-buy-board">{item.brand} · {item.mcu}</div>
              <h1 className="el-buy-title">{item.title}</h1>
              <div className="el-buy-price-wrap">
                <div className="el-buy-price">₹{item.priceInr}</div>
                <span className="el-buy-mrp">₹{mrp}</span>
                <span className="el-buy-discount">{offPct}% OFF</span>
              </div>
              <p className="el-buy-note">
                Instant 24-hour archive access for all {item.filesIncluded.length} organized file(s). Fee covers electronic repair archive management, indexing &amp; verification only.
              </p>

              <FirmwareDetailActions item={item} />

              <div className="el-buy-checklist">
                <div>&#10003; Family: {item.family}</div>
                <div>&#10003; Format: .{item.fileFormat}</div>
                <div>&#10003; Instant download link &amp; email receipt</div>
                <div>&#10003; Independent file organizer &middot; Brand denotes PCB compatibility only</div>
              </div>

              <div className="el-archive-fee-note">
                <strong>Archive Management Fee Only:</strong> Expert Lab is a technical file organizer &amp; indexing repository. This charge covers cloud storage, checksum verification, and catalog maintenance — not the sale of proprietary OEM software.{' '}
                <Link href="/terms">Terms</Link> &middot; <Link href="/dmca">DMCA</Link>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="el-related-section">
            <h2 className="el-related-title">Related Firmware</h2>
            <div className="el-related-grid">
              {related.map((rel) => {
                const relBadge = rel.catSlug === 'eeprom-data' ? 'el-badge-eeprom' : 'el-badge-mcu';
                return (
                  <article key={rel.id} className="el-card">
                    <Link href={rel.url} className="el-card-thumb">
                      <span className={`el-card-badge ${relBadge}`}>{rel.category}</span>
                      <span className="el-card-ext">.{rel.fileFormat}</span>
                      <McuChipSvg mcu={rel.mcu} uid={`rel_${rel.id}`} size="md" />
                    </Link>
                    <div className="el-card-body el-card-body-row">
                      <div className="el-card-main">
                        <div className="el-card-board">{rel.brand}</div>
                        <h3 className="el-card-title"><Link href={rel.url}>{rel.title}</Link></h3>
                        <div className="el-card-specs">
                          <span className="el-spec-tag">{rel.mcu}</span>
                          <span className="el-spec-tag">
                            {rel.filesIncluded.length} file{rel.filesIncluded.length > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>
                      <RelatedCardFooter item={rel} />
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        <section className="el-browse-section">
          <div className="el-browse-head">
            <h2>Browse by Firmware Type</h2>
            <p>Jump straight into verified MCU hex packages or EEPROM binary dumps.</p>
          </div>
          <div className="el-browse-grid">
            <Link href="/?cat=mcu-data" className="el-browse-card">
              <div className="el-browse-art" aria-hidden="true">
                <svg viewBox="0 0 180 130" width="164" height="118" fill="none">
                  <defs>
                    <linearGradient id="elBrowseMcuFlap" x1="20" y1="52" x2="160" y2="116" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#86efac" />
                      <stop offset="100%" stopColor="#16a34a" />
                    </linearGradient>
                  </defs>
                  <path d="M22 36 C22 30.5 26.5 26 32 26 H68 L78 38 H148 C153.5 38 158 42.5 158 48 V106 C158 111.5 153.5 116 148 116 H32 C26.5 116 22 111.5 22 106 V36 Z" fill="#066802" />
                  <rect x="44" y="12" width="92" height="56" rx="5.5" fill="#ffffff" stroke="#86efac" strokeWidth="1.5" />
                  <rect x="54" y="21" width="38" height="4.5" rx="2.2" fill="#067a02" />
                  <rect x="106" y="19" width="22" height="12" rx="3" fill="#0e1710" />
                  <text x="117" y="28" textAnchor="middle" fill="#86efac" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700">.BIN</text>
                  <path d="M18 56 C18 52 21.2 49 25.2 49 H154.8 C158.8 49 162 52 162 56 L156 108 C155.5 112.5 151.7 116 147.2 116 H32.8 C28.3 116 24.5 112.5 24 108 L18 56 Z" fill="url(#elBrowseMcuFlap)" />
                  <rect x="46" y="72" width="88" height="22" rx="11" fill="#0e1710" />
                  <text x="90" y="86.5" textAnchor="middle" fill="#c2f8be" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700">{mcuCount}+ FILES</text>
                </svg>
              </div>
              <div className="el-browse-info">
                <span className="el-card-badge el-badge-mcu" style={{ position: 'static', display: 'inline-block', marginBottom: 8 }}>Microcontrollers</span>
                <h3>Browse MCU Data</h3>
                <p>TI C2000, Renesas RL78/RX &amp; Infineon motor control firmware.</p>
                <span className="el-btn el-btn-primary el-btn-sm">Browse MCU &rarr;</span>
              </div>
            </Link>

            <Link href="/?cat=eeprom-data" className="el-browse-card">
              <div className="el-browse-art" aria-hidden="true">
                <svg viewBox="0 0 180 130" width="164" height="118" fill="none">
                  <defs>
                    <linearGradient id="elBrowseEepFlap" x1="20" y1="52" x2="160" y2="116" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#a7f3d0" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                  <path d="M22 36 C22 30.5 26.5 26 32 26 H68 L78 38 H148 C153.5 38 158 42.5 158 48 V106 C158 111.5 153.5 116 148 116 H32 C26.5 116 22 111.5 22 106 V36 Z" fill="#065f46" />
                  <rect x="44" y="12" width="92" height="56" rx="5.5" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.5" />
                  <rect x="54" y="21" width="38" height="4.5" rx="2.2" fill="#059669" />
                  <rect x="106" y="19" width="22" height="12" rx="3" fill="#0e1710" />
                  <text x="117" y="28" textAnchor="middle" fill="#a7f3d0" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700">.EEP</text>
                  <path d="M18 56 C18 52 21.2 49 25.2 49 H154.8 C158.8 49 162 52 162 56 L156 108 C155.5 112.5 151.7 116 147.2 116 H32.8 C28.3 116 24.5 112.5 24 108 L18 56 Z" fill="url(#elBrowseEepFlap)" />
                  <rect x="46" y="72" width="88" height="22" rx="11" fill="#0e1710" />
                  <text x="90" y="86.5" textAnchor="middle" fill="#a7f3d0" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700">{eepromCount}+ FILES</text>
                </svg>
              </div>
              <div className="el-browse-info">
                <span className="el-card-badge el-badge-eeprom" style={{ position: 'static', display: 'inline-block', marginBottom: 8 }}>Serial Memory</span>
                <h3>Browse EEPROM Data</h3>
                <p>Tested 24C02–24C64 &amp; SPI NOR flash .BIN dumps.</p>
                <span className="el-btn el-btn-outline el-btn-sm">Browse EEPROM &rarr;</span>
              </div>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
