'use client';

import React, { useMemo, useState } from 'react';

export interface SensorEntry {
  name: string;
  connector: string;
  val15C: string;
  val25C: string;
  biasResistor: string;
}

export interface SensorModelRecord {
  id: string;
  model: string;
  brand: string;
  biasType: string;
  sensorCount: number;
  sensors: SensorEntry[];
}

function getWireColorHex(connector: string): string | null {
  const up = connector.toUpperCase();
  if (up.includes('WHITE')) return '#f8fafc';
  if (up.includes('BLACK')) return '#18181b';
  if (up.includes('YELLOW')) return '#eab308';
  if (up.includes('RED')) return '#dc2626';
  if (up.includes('BLUE')) return '#2563eb';
  if (up.includes('GREEN')) return '#16a34a';
  if (up.includes('BROWN')) return '#78350f';
  if (up.includes('ORANGE')) return '#ea580c';
  return null;
}

export default function SensorCatalogClient({ items }: { items: SensorModelRecord[] }) {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((it) => counts.set(it.brand, (counts.get(it.brand) || 0) + 1));
    return ['ALL', ...Array.from(counts.keys()).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (brand !== 'ALL' && it.brand !== brand) return false;
      if (!q) return true;
      const hay = `${it.brand} ${it.model} ${it.biasType}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, brand, query]);

  const selectedItem = useMemo(
    () => (selectedId ? items.find((i) => i.id === selectedId) || null : null),
    [items, selectedId]
  );

  const relatedItems = useMemo(() => {
    if (!selectedItem) return [];
    const sameBrand = items.filter((i) => i.id !== selectedItem.id && i.brand === selectedItem.brand);
    const others = items.filter((i) => i.id !== selectedItem.id && i.brand !== selectedItem.brand);
    return [...sameBrand, ...others].slice(0, 4);
  }, [items, selectedItem]);

  const openModel = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (selectedItem) {
    return (
      <div className="el-sensors-wrap el-adm-tab-stage">
        <div className="el-sensor-article-top">
          <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={() => setSelectedId(null)}>
            &larr; All Sensor Models
          </button>
        </div>

        <article className="el-sensor-article">
          <div className="el-sensor-article-head">
            <div className="el-sensor-badges">
              <span className="el-adm-brand-tag">{selectedItem.brand}</span>
              <span className="el-sensor-bias-tag">{selectedItem.biasType}</span>
              <span className="el-sensor-bias-tag">{selectedItem.sensorCount} Sensors</span>
            </div>
            <h2>{selectedItem.model}</h2>
            <p>
              Verified NTC thermistor resistance values at <strong>15°C</strong> and <strong>25°C</strong>, connector wire colors, and PCB biasing resistor values.
            </p>
          </div>

          <div className="el-sensor-rows">
            {selectedItem.sensors.map((s, idx) => {
              const dotHex = getWireColorHex(s.connector);
              return (
                <div key={`${selectedItem.id}-${idx}`} className="el-sensor-row">
                  <div className="el-sensor-name-col">
                    <div className="el-sensor-name">{s.name}</div>
                    {s.connector && (
                      <div className="el-sensor-wire">
                        {dotHex && <span className="el-sensor-wire-dot" style={{ background: dotHex }} />}
                        <span>{s.connector}</span>
                      </div>
                    )}
                  </div>

                  <div className="el-sensor-vals">
                    {s.val15C && (
                      <div className="el-sensor-metric">
                        <small>@15°C</small>
                        <strong>{s.val15C}</strong>
                      </div>
                    )}
                    {s.val25C && (
                      <div className="el-sensor-metric is-main">
                        <small>@25°C</small>
                        <strong>{s.val25C}</strong>
                      </div>
                    )}
                    {s.biasResistor && (
                      <div className="el-sensor-metric">
                        <small>Bias R</small>
                        <strong>{s.biasResistor}</strong>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <section className="el-sensor-related">
          <h3>Related PCB Sensor Models</h3>
          <div className="el-sensor-post-list">
            {relatedItems.map((rel) => (
              <button
                key={rel.id}
                type="button"
                className="el-sensor-post-row"
                onClick={() => openModel(rel.id)}
              >
                <div className="el-sensor-post-left">
                  <span className="el-adm-brand-tag">{rel.brand}</span>
                  <strong>{rel.model}</strong>
                </div>
                <div className="el-sensor-post-right">
                  <span className="el-sensor-bias-tag">{rel.sensorCount} Sensors</span>
                  <span className="el-sensor-post-cta">Read Values &rarr;</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="el-sensors-wrap">
      <div className="el-sensors-toolbar">
        <div className="el-sensors-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            placeholder="Search PCB model (e.g. MITE35DG, MCC-5009, EAX66205202, KFR-35W)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="el-sensors-brands" role="tablist" aria-label="Filter by brand">
          {brands.map((b) => (
            <button
              key={b}
              type="button"
              className={`el-adm-pill-btn ${brand === b ? 'active' : ''}`}
              onClick={() => setBrand(b)}
            >
              {b === 'ALL' ? `All (${items.length})` : b}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="el-empty-state">
          <h3>No matching PCB sensor models</h3>
          <p style={{ color: 'var(--el-muted)', marginTop: 6 }}>Try searching another board revision or brand.</p>
        </div>
      ) : (
        <div className="el-sensor-post-list">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className="el-sensor-post-row"
              onClick={() => openModel(item.id)}
            >
              <div className="el-sensor-post-left">
                <span className="el-adm-brand-tag">{item.brand}</span>
                <strong>{item.model}</strong>
              </div>
              <div className="el-sensor-post-right">
                <span className="el-sensor-bias-tag">{item.sensorCount} Sensors</span>
                <span className="el-sensor-post-cta">View Values &rarr;</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
