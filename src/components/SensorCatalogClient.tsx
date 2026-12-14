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

interface SensorVariantGroup {
  key: string;
  typeNumber: number;
  sensors: SensorEntry[];
  models: string[];
}

interface BrandGroup {
  brand: string;
  variants: SensorVariantGroup[];
  totalModels: number;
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

const POPULAR_BRANDS = new Set(['DAIKIN', 'LG', 'VOLTAS', 'CARRIER', 'BLUESTAR', 'HAIER']);

export default function SensorCatalogClient({ items }: { items: SensorModelRecord[] }) {
  const [query, setQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);

  const brandGroups = useMemo<BrandGroup[]>(() => {
    const map = new Map<string, Map<string, { sensors: SensorEntry[]; models: string[] }>>();

    for (const item of items) {
      if (!POPULAR_BRANDS.has(item.brand)) continue;
      if (!map.has(item.brand)) map.set(item.brand, new Map());
      const variantMap = map.get(item.brand)!;
      const sig = JSON.stringify(
        item.sensors.map((s) => [s.name, s.val25C || '', s.connector || ''])
      );
      if (!variantMap.has(sig)) {
        variantMap.set(sig, { sensors: item.sensors, models: [item.model] });
      } else {
        variantMap.get(sig)!.models.push(item.model);
      }
    }

    return Array.from(map.entries())
      .map(([brand, variantMap]) => {
        const variants: SensorVariantGroup[] = Array.from(variantMap.entries()).map(([key, v], idx) => ({
          key,
          typeNumber: idx + 1,
          sensors: v.sensors,
          models: v.models,
        }));
        const totalModels = variants.reduce((sum, v) => sum + v.models.length, 0);
        return { brand, variants, totalModels };
      })
      .sort((a, b) => a.brand.localeCompare(b.brand));
  }, [items]);

  const filteredBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return brandGroups;
    return brandGroups.filter(
      (g) =>
        g.brand.toLowerCase().includes(q) ||
        g.variants.some((v) => v.models.some((m) => m.toLowerCase().includes(q)))
    );
  }, [brandGroups, query]);

  const activeBrandGroup = useMemo(
    () => (selectedBrand ? brandGroups.find((g) => g.brand === selectedBrand) || null : null),
    [brandGroups, selectedBrand]
  );

  const openBrand = (brandName: string) => {
    setSelectedBrand(brandName);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (activeBrandGroup) {
    const typeCount = activeBrandGroup.variants.length;
    return (
      <div className="el-sensors-wrap el-adm-tab-stage">
        <div className="el-sensor-article-top">
          <button type="button" className="el-btn el-btn-outline el-btn-sm" onClick={() => setSelectedBrand(null)}>
            &larr; All Brands
          </button>
        </div>

        <div className="el-sensor-brand-banner">
          <span className="el-adm-brand-tag">{activeBrandGroup.brand}</span>
          <h2>
            {activeBrandGroup.brand} uses {typeCount} type{typeCount === 1 ? '' : 's'} of sensor{typeCount === 1 ? '' : 's'}
          </h2>
          <p>Showing verified @25°C NTC resistance values and wire/connector color codes.</p>
        </div>

        <div className="el-sensor-variants-list">
          {activeBrandGroup.variants.map((variant) => (
            <article key={variant.key} className="el-sensor-card">
              <div className="el-sensor-card-head">
                <div className="el-sensor-badges">
                  <span className="el-sensor-type-pill">Type {variant.typeNumber}</span>
                  <span className="el-sensor-bias-tag">{variant.sensors.length} Sensors</span>
                </div>
                <div className="el-sensor-models-line">
                  Boards: {variant.models.join(' · ')}
                </div>
              </div>

              <div className="el-sensor-rows">
                {variant.sensors.map((s, idx) => {
                  const dotHex = getWireColorHex(s.connector);
                  return (
                    <div key={`${variant.typeNumber}-${idx}`} className="el-sensor-row">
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
                        <div className="el-sensor-metric is-main">
                          <small>@25°C</small>
                          <strong>{s.val25C || '—'}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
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
            placeholder="Search brand or board (e.g. DAIKIN, LG, CARRIER, MITE35DG)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredBrands.length === 0 ? (
        <div className="el-empty-state">
          <h3>No matching brands found</h3>
          <p style={{ color: 'var(--el-muted)', marginTop: 6 }}>Try searching another AC brand or PCB model.</p>
        </div>
      ) : (
        <div className="el-sensor-brand-grid">
          {filteredBrands.map((group) => (
            <button
              key={group.brand}
              type="button"
              className="el-sensor-brand-card"
              onClick={() => openBrand(group.brand)}
            >
              <div className="el-sensor-brand-top">
                <span className="el-adm-brand-tag">
                  {group.variants.length} Type{group.variants.length === 1 ? '' : 's'}
                </span>
                <span className="el-sensor-brand-arrow">&rarr;</span>
              </div>
              <h3>{group.brand}</h3>
              <p>{group.totalModels} PCB board{group.totalModels === 1 ? '' : 's'} &middot; @25°C values</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
