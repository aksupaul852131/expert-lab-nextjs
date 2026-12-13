'use client';

import React, { useMemo, useState } from 'react';

type ToolTab = 'resistor' | 'smd' | 'comparator' | 'divider';

interface ColorDef {
  id: string;
  name: string;
  hex: string;
  textDark?: boolean;
  digit?: number;
  mult?: number;
  multLabel?: string;
  tol?: string;
  tolPct?: number;
}

const RESISTOR_COLORS: ColorDef[] = [
  { id: 'black', name: 'Black', hex: '#18181b', digit: 0, mult: 1, multLabel: '×1 Ω' },
  { id: 'brown', name: 'Brown', hex: '#78350f', digit: 1, mult: 10, multLabel: '×10 Ω', tol: '±1%', tolPct: 1 },
  { id: 'red', name: 'Red', hex: '#dc2626', digit: 2, mult: 100, multLabel: '×100 Ω', tol: '±2%', tolPct: 2 },
  { id: 'orange', name: 'Orange', hex: '#ea580c', digit: 3, mult: 1_000, multLabel: '×1 kΩ' },
  { id: 'yellow', name: 'Yellow', hex: '#eab308', textDark: true, digit: 4, mult: 10_000, multLabel: '×10 kΩ' },
  { id: 'green', name: 'Green', hex: '#16a34a', digit: 5, mult: 100_000, multLabel: '×100 kΩ', tol: '±0.5%', tolPct: 0.5 },
  { id: 'blue', name: 'Blue', hex: '#2563eb', digit: 6, mult: 1_000_000, multLabel: '×1 MΩ', tol: '±0.25%', tolPct: 0.25 },
  { id: 'violet', name: 'Violet', hex: '#7c3aed', digit: 7, mult: 10_000_000, multLabel: '×10 MΩ', tol: '±0.1%', tolPct: 0.1 },
  { id: 'grey', name: 'Grey', hex: '#6b7280', digit: 8, mult: 100_000_000, multLabel: '×100 MΩ', tol: '±0.05%', tolPct: 0.05 },
  { id: 'white', name: 'White', hex: '#f8fafc', textDark: true, digit: 9, mult: 1_000_000_000, multLabel: '×1 GΩ' },
  { id: 'gold', name: 'Gold', hex: '#d4af37', textDark: true, mult: 0.1, multLabel: '×0.1 Ω', tol: '±5%', tolPct: 5 },
  { id: 'silver', name: 'Silver', hex: '#cbd5e1', textDark: true, mult: 0.01, multLabel: '×0.01 Ω', tol: '±10%', tolPct: 10 },
];

const EIA96_BASE: Record<string, number> = {
  '01': 100, '02': 102, '03': 105, '04': 107, '05': 110, '06': 113, '07': 115, '08': 118,
  '09': 121, '10': 124, '11': 127, '12': 130, '13': 133, '14': 137, '15': 140, '16': 143,
  '17': 147, '18': 150, '19': 154, '20': 158, '21': 162, '22': 165, '23': 169, '24': 174,
  '25': 178, '26': 182, '27': 187, '28': 191, '29': 196, '30': 200, '31': 205, '32': 210,
  '33': 215, '34': 221, '35': 226, '36': 232, '37': 237, '38': 243, '39': 249, '40': 255,
  '41': 261, '42': 267, '43': 274, '44': 280, '45': 287, '46': 294, '47': 301, '48': 309,
  '49': 316, '50': 324, '51': 332, '52': 340, '53': 348, '54': 357, '55': 365, '56': 374,
  '57': 383, '58': 392, '59': 402, '60': 412, '61': 422, '62': 432, '63': 442, '64': 453,
  '65': 464, '66': 475, '67': 487, '68': 499, '69': 511, '70': 523, '71': 536, '72': 549,
  '73': 562, '74': 576, '75': 590, '76': 604, '77': 619, '78': 634, '79': 649, '80': 665,
  '81': 681, '82': 698, '83': 715, '84': 732, '85': 750, '86': 768, '87': 787, '88': 806,
  '89': 825, '90': 845, '91': 866, '92': 887, '93': 909, '94': 931, '95': 953, '96': 976,
};

const EIA96_MULT: Record<string, number> = {
  Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1000, E: 10000, F: 100000,
};

function formatOhms(ohms: number): string {
  if (!Number.isFinite(ohms) || ohms < 0) return '—';
  if (ohms >= 1_000_000_000) return `${+(ohms / 1_000_000_000).toFixed(2)} GΩ`;
  if (ohms >= 1_000_000) return `${+(ohms / 1_000_000).toFixed(2)} MΩ`;
  if (ohms >= 1_000) return `${+(ohms / 1_000).toFixed(2)} kΩ`;
  if (ohms < 1 && ohms > 0) return `${+ohms.toFixed(3)} Ω`;
  return `${+ohms.toFixed(2)} Ω`;
}

function decodeSmdResistor(raw: string): { main: string; detail: string; type: string } | null {
  const s = raw.trim().toUpperCase();
  if (!s) return null;
  if (/^0+$/.test(s)) return { main: '0 Ω (Jumper)', detail: 'Zero-ohm PCB link / jumper resistor', type: 'Jumper' };
  if (/^\d*R\d+$/.test(s) || /^\d+R$/.test(s)) {
    const val = parseFloat(s.replace('R', '.'));
    return { main: formatOhms(val), detail: 'R-notation (R = decimal point)', type: 'Low-Ohmic' };
  }
  if (/^\d+[KM]\d*$/.test(s)) {
    const unit = s.includes('K') ? 1_000 : 1_000_000;
    const val = parseFloat(s.replace(/[KM]/, '.')) * unit;
    return { main: formatOhms(val), detail: 'Letter decimal notation', type: 'Standard' };
  }
  if (/^\d{3}$/.test(s)) {
    const base = Number(s.slice(0, 2));
    const mult = Math.pow(10, Number(s[2]));
    return { main: formatOhms(base * mult), detail: `${base} × 10^${s[2]} Ω (±5% typical)`, type: '3-Digit EIA' };
  }
  if (/^\d{4}$/.test(s)) {
    const base = Number(s.slice(0, 3));
    const mult = Math.pow(10, Number(s[3]));
    return { main: formatOhms(base * mult), detail: `${base} × 10^${s[3]} Ω (±1% precision)`, type: '4-Digit EIA' };
  }
  if (/^\d{2}[A-Z]$/.test(s)) {
    const base = EIA96_BASE[s.slice(0, 2)];
    const mult = EIA96_MULT[s[2]];
    if (base && mult) {
      return { main: formatOhms(base * mult), detail: `EIA-96 code ${s.slice(0, 2)} (${base}) × ${mult} (±1%)`, type: 'EIA-96 1%' };
    }
  }
  return null;
}

function decodeCapCode(raw: string): { main: string; detail: string } | null {
  const s = raw.trim().toUpperCase();
  if (!/^\d{3}$/.test(s)) return null;
  const sig = Number(s.slice(0, 2));
  const exp = Number(s[2]);
  const pf = sig * Math.pow(10, exp);
  const nf = pf / 1_000;
  const uf = pf / 1_000_000;
  const main = uf >= 1 ? `${+uf.toFixed(3)} µF` : nf >= 1 ? `${+nf.toFixed(3)} nF` : `${pf} pF`;
  return {
    main,
    detail: `${pf.toLocaleString()} pF · ${+nf.toFixed(4)} nF · ${+uf.toFixed(6)} µF`,
  };
}

interface PcbBlock {
  id: string;
  title: string;
  short: string;
  voltage: string;
  symptoms: string[];
  checks: string[];
}

const PCB_BLOCKS: PcbBlock[] = [
  {
    id: 'emi',
    title: 'EMI Filter & Bridge Rectifier',
    short: 'AC Input',
    voltage: '230V AC → 310V DC',
    symptoms: ['No power / Dead PCB', 'Main fuse blown repeatedly', 'MOV / Varistor burnt'],
    checks: ['Check fuse, NTC thermistor & MOV continuity', 'Test bridge rectifier diodes (0.45V–0.6V drop)', 'Measure ~310V–325V DC across main bulk capacitor'],
  },
  {
    id: 'smps',
    title: 'SMPS Power Supply Section',
    short: '15V / 12V / 5V',
    voltage: '15V · 12V · 5V / 3.3V',
    symptoms: ['Relay clicking / blinking LED', 'Low or fluctuating 5V rail', 'VIPer / TNY / TOP IC overheating'],
    checks: ['Verify 15V (for IPM gate drive) and 12V (for relays)', 'Check 7805 / AMS1117 5V & 3.3V regulator output', 'Inspect secondary electrolytic caps for high ESR / bulging'],
  },
  {
    id: 'ipm',
    title: 'IPM & Compressor Drive',
    short: 'IPM / IGBT',
    voltage: '310V DC + 15V Vcc',
    symptoms: ['Compressor not starting / Trip error', 'IPM short between U/V/W and P/N', 'Over-current fault immediately'],
    checks: ['Diode test P→U/V/W and N→U/V/W (all 6 legs balanced)', 'Check bootstrap capacitors & 15V IPM supply', 'Verify shunt resistor (0.01Ω–0.1Ω) & Fo fault pin'],
  },
  {
    id: 'mcu',
    title: 'MCU & EEPROM Control Section',
    short: 'MCU + 24Cxx',
    voltage: '5.0V or 3.3V DC',
    symptoms: ['EEPROM / Model error code', 'Buzzer beeps continuously', 'Dead MCU despite good 5V rail'],
    checks: ['Check 3.3V/5V Vdd ripple and RESET pin state', 'Inspect crystal oscillator (4MHz–20MHz) with scope', 'Verify SDA/SCL pull-ups (4.7kΩ) & flash verified EEPROM dump'],
  },
  {
    id: 'sensors',
    title: 'NTC Sensors & Communication',
    short: 'NTC / Comm',
    voltage: '1.5V–3.5V · 0–24V Pulse',
    symptoms: ['Indoor/Outdoor temp sensor error', 'E1 / E6 Communication error', 'Wrong fan RPM / Hall feedback fault'],
    checks: ['Compare room/coil NTC resistance (5kΩ/10kΩ/15kΩ @ 25°C)', 'Check optocouplers (PC817 / TLP) on IDU-ODU comm line', 'Verify Zener diodes & pull-up resistors in divider network'],
  },
];

export default function PcbToolsWorkbench() {
  const [activeTab, setActiveTab] = useState<ToolTab | null>(null);

  // Tool 1: Resistor Color Code State
  const [bandCount, setBandCount] = useState<4 | 5>(4);
  const [selectedBand, setSelectedBand] = useState<number>(0);
  const [bandModalSlot, setBandModalSlot] = useState<number | null>(null);
  const [bands, setBands] = useState<string[]>(['yellow', 'violet', 'red', 'brown', 'gold']);

  // Tool 2: SMD Decoder State
  const [smdMode, setSmdMode] = useState<'resistor' | 'capacitor'>('resistor');
  const [smdCode, setSmdCode] = useState('472');

  // Tool 3: Comparator Simulator State
  const [compType, setCompType] = useState<'lm393' | 'lm358'>('lm393');
  const [compVcc, setCompVcc] = useState<number>(5);
  const [compVPlus, setCompVPlus] = useState<string>('3.1');
  const [compVMinus, setCompVMinus] = useState<string>('2.5');

  // Tool 4: Voltage Divider & Ohm's Law
  const [vin, setVin] = useState('12');
  const [r1, setR1] = useState('10');
  const [r2, setR2] = useState('4.7');
  const [ohmV, setOhmV] = useState('15');
  const [ohmR, setOhmR] = useState('1000');

  const activeIndices = bandCount === 4 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4];

  const getColor = (id: string) => RESISTOR_COLORS.find((c) => c.id === id) || RESISTOR_COLORS[0];

  const resistorResult = useMemo(() => {
    const b1 = getColor(bands[0]).digit ?? 0;
    const b2 = getColor(bands[1]).digit ?? 0;
    const b3 = getColor(bands[2]).digit ?? 0;
    const mult = getColor(bands[3]).mult ?? 1;
    const tolDef = getColor(bands[4]);
    const base = bandCount === 4 ? b1 * 10 + b2 : b1 * 100 + b2 * 10 + b3;
    const ohms = base * mult;
    const pct = tolDef.tolPct ?? 5;
    const minOhms = ohms * (1 - pct / 100);
    const maxOhms = ohms * (1 + pct / 100);
    return {
      formatted: formatOhms(ohms),
      tol: tolDef.tol || '±5%',
      range: `${formatOhms(minOhms)} – ${formatOhms(maxOhms)}`,
    };
  }, [bandCount, bands]);

  const allowedColorsForBand = (slot: number) => {
    if (slot === 0) return RESISTOR_COLORS.filter((c) => typeof c.digit === 'number' && c.digit > 0);
    if (slot === 1 || slot === 2) return RESISTOR_COLORS.filter((c) => typeof c.digit === 'number');
    if (slot === 3) return RESISTOR_COLORS.filter((c) => typeof c.mult === 'number');
    return RESISTOR_COLORS.filter((c) => Boolean(c.tol));
  };

  const bandLabels = (slot: number) => {
    if (slot === 0) return '1st Digit';
    if (slot === 1) return '2nd Digit';
    if (slot === 2) return '3rd Digit';
    if (slot === 3) return 'Multiplier';
    return 'Tolerance';
  };

  const openBandPicker = (slot: number) => {
    setSelectedBand(slot);
    setBandModalSlot(slot);
  };

  const updateBandColor = (colorId: string) => {
    if (bandModalSlot === null) return;
    const targetSlot = bandModalSlot;
    setBands((prev) => {
      const next = [...prev];
      next[targetSlot] = colorId;
      return next;
    });
    setBandModalSlot(null);
  };

  const applyPreset = (preset: string[]) => {
    setBands(preset);
  };

  const smdDecoded = useMemo(() => {
    return smdMode === 'resistor' ? decodeSmdResistor(smdCode) : decodeCapCode(smdCode);
  }, [smdMode, smdCode]);

  const compState = useMemo(() => {
    const vp = parseFloat(compVPlus);
    const vm = parseFloat(compVMinus);
    if (!Number.isFinite(vp) || !Number.isFinite(vm)) return null;
    const isHigh = vp > vm;
    const isEqual = Math.abs(vp - vm) < 0.005;
    return {
      vp,
      vm,
      diff: vp - vm,
      isHigh,
      isEqual,
      outV: isHigh ? (compType === 'lm358' ? Math.max(0, compVcc - 1.2) : compVcc) : 0,
    };
  }, [compVPlus, compVMinus, compVcc, compType]);

  const dividerVout = useMemo(() => {
    const v = parseFloat(vin);
    const r1v = parseFloat(r1);
    const r2v = parseFloat(r2);
    if (!Number.isFinite(v) || !Number.isFinite(r1v) || !Number.isFinite(r2v) || r1v + r2v <= 0) return null;
    return (v * r2v) / (r1v + r2v);
  }, [vin, r1, r2]);

  const ohmSolved = useMemo(() => {
    const v = parseFloat(ohmV);
    const r = parseFloat(ohmR);
    if (!Number.isFinite(v) || !Number.isFinite(r) || r <= 0) return null;
    const currentMa = (v / r) * 1000;
    const powerMw = ((v * v) / r) * 1000;
    return { currentMa, powerMw };
  }, [ohmV, ohmR]);

  const visualSlots = bandCount === 4 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4];
  const bandPositions = bandCount === 4 ? [136, 178, 224, 294] : [126, 162, 198, 236, 296];
  const activeBandAnchorPct = (() => {
    if (bandModalSlot === null) return 50;
    const idx = visualSlots.indexOf(bandModalSlot);
    if (idx === -1) return 50;
    const rawPct = ((bandPositions[idx] + 9) / 440) * 100;
    return Math.min(78, Math.max(22, rawPct));
  })();

  const toolCards: { id: ToolTab; tag: string; title: string; icon: React.ReactNode }[] = [
    {
      id: 'resistor',
      tag: '4 & 5 Band',
      title: 'Resistor Color Code',
      icon: (
        <svg viewBox="0 0 120 44" width="108" height="40" aria-hidden="true">
          <rect x="4" y="19" width="20" height="6" rx="2" fill="#94a3b8" />
          <rect x="96" y="19" width="20" height="6" rx="2" fill="#94a3b8" />
          <path d="M22,11 C22,7 26,5 32,5 L88,5 C94,5 98,7 98,11 L98,33 C98,37 94,39 88,39 L32,39 C26,39 22,37 22,33 Z" fill="#ebd2a0" stroke="#b0915a" strokeWidth="1.5" />
          <rect x="34" y="6" width="7" height="32" rx="1" fill="#eab308" />
          <rect x="48" y="6" width="7" height="32" rx="1" fill="#7c3aed" />
          <rect x="62" y="6" width="7" height="32" rx="1" fill="#dc2626" />
          <rect x="80" y="6" width="7" height="32" rx="1" fill="#d4af37" />
        </svg>
      ),
    },
    {
      id: 'smd',
      tag: 'EIA-96 & Caps',
      title: 'SMD Code Decoder',
      icon: (
        <svg viewBox="0 0 110 48" width="100" height="44" aria-hidden="true">
          <rect x="10" y="8" width="16" height="32" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
          <rect x="84" y="8" width="16" height="32" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.3" />
          <rect x="23" y="8" width="64" height="32" rx="2" fill="#171c18" stroke="#334136" strokeWidth="1.5" />
          <text x="55" y="29" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="800" fontFamily="monospace">472</text>
        </svg>
      ),
    },
    {
      id: 'comparator',
      tag: 'LM393 / LM358',
      title: 'Comparator Simulator',
      icon: (
        <svg viewBox="0 0 110 52" width="100" height="46" aria-hidden="true">
          <path d="M12 18h24M12 34h24M74 26h22" stroke="#114b26" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="36,8 36,44 74,26" fill="#e7f5ea" stroke="#114b26" strokeWidth="2" strokeLinejoin="round" />
          <text x="43" y="21" fontSize="11" fontWeight="800" fill="#114b26">+</text>
          <text x="44" y="37" fontSize="12" fontWeight="800" fill="#114b26">&minus;</text>
          <circle cx="96" cy="26" r="5" fill="#16a34a" />
        </svg>
      ),
    },
    {
      id: 'divider',
      tag: 'Vout & Power',
      title: "Voltage Divider & Ohm's",
      icon: (
        <svg viewBox="0 0 110 52" width="100" height="46" aria-hidden="true">
          <path d="M16 12h36v8M52 34v10M52 27h30" stroke="#114b26" strokeWidth="2" strokeLinecap="round" fill="none" />
          <rect x="42" y="16" width="20" height="10" rx="2" fill="#c2f8be" stroke="#114b26" strokeWidth="1.5" />
          <rect x="42" y="30" width="20" height="10" rx="2" fill="#c2f8be" stroke="#114b26" strokeWidth="1.5" />
          <circle cx="86" cy="27" r="4" fill="#16a34a" />
          <text x="86" y="18" textAnchor="middle" fill="#114b26" fontSize="9.5" fontWeight="800" fontFamily="monospace">Vout</text>
        </svg>
      ),
    },
  ];

  const openTool = (id: ToolTab) => {
    setActiveTab(id);
    setBandModalSlot(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="el-tools-wrap">
      {activeTab === null && (
        <div className="el-tools-hub-grid el-adm-tab-stage">
          {toolCards.map((tc) => (
            <button
              key={tc.id}
              type="button"
              className="el-tools-hub-card"
              onClick={() => openTool(tc.id)}
            >
              <div className="el-tools-hub-visual">
                {tc.icon}
              </div>
              <div className="el-tools-hub-meta">
                <h3>{tc.title}</h3>
                <div className="el-tools-hub-foot">
                  <span className="el-adm-brand-tag">{tc.tag}</span>
                  <span className="el-tools-hub-cta">Open &rarr;</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* TOOL 1: INTERACTIVE RESISTOR COLOR CODE */}
      {activeTab === 'resistor' && (
        <section className="el-tool-card el-adm-tab-stage">
          <div className="el-tool-head">
            <div>
              <h2>Interactive Resistor Color Code Calculator</h2>
              <p>Tap any color band directly on the resistor below to change its color.</p>
            </div>
            <div className="el-tool-mode-pills">
              <button
                type="button"
                className={`el-tool-pill ${bandCount === 4 ? 'active' : ''}`}
                onClick={() => {
                  setBandCount(4);
                  if (selectedBand === 2) setSelectedBand(0);
                }}
              >
                4-Band
              </button>
              <button
                type="button"
                className={`el-tool-pill ${bandCount === 5 ? 'active' : ''}`}
                onClick={() => setBandCount(5)}
              >
                5-Band
              </button>
            </div>
          </div>

          {/* Visual SVG Resistor Stage */}
          <div className="el-resistor-stage" onClick={() => setBandModalSlot(null)}>
            <div className="el-resistor-svg-wrap" onClick={(e) => e.stopPropagation()}>
              <svg viewBox="0 0 440 130" className="el-resistor-svg" role="img" aria-label="Interactive resistor diagram">
              <defs>
                <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e2e8f0" />
                  <stop offset="50%" stopColor="#94a3b8" />
                  <stop offset="100%" stopColor="#64748b" />
                </linearGradient>
                <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f5e6c8" />
                  <stop offset="45%" stopColor="#e7cf9f" />
                  <stop offset="100%" stopColor="#c7aa74" />
                </linearGradient>
              </defs>

              {/* Metal Leads */}
              <rect x="14" y="61" width="76" height="8" rx="3" fill="url(#leadGrad)" />
              <rect x="350" y="61" width="76" height="8" rx="3" fill="url(#leadGrad)" />

              {/* Resistor Ceramic Body */}
              <path
                d="M90,42 C90,33 102,28 118,28 L138,33 L302,33 L322,28 C338,28 350,33 350,42 L350,88 C350,97 338,102 322,102 L302,97 L138,97 L118,102 C102,102 90,97 90,88 Z"
                fill="url(#bodyGrad)"
                stroke="#a68a56"
                strokeWidth="1.5"
              />

              {/* Clickable Color Bands */}
              {visualSlots.map((slot, idx) => {
                const x = bandPositions[idx];
                const col = getColor(bands[slot]);
                const isActive = bandModalSlot === slot || (bandModalSlot === null && selectedBand === slot);
                return (
                  <g
                    key={slot}
                    className="el-resistor-band-hit"
                    onClick={(e) => { e.stopPropagation(); openBandPicker(slot); }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBandPicker(slot); } }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${bandLabels(slot)} (${col.name})`}
                  >
                    {isActive && (
                      <rect
                        x={x - 4}
                        y="26"
                        width="26"
                        height="78"
                        rx="6"
                        fill="none"
                        stroke="#114b26"
                        strokeWidth="2.5"
                        strokeDasharray="4 2"
                      />
                    )}
                    <rect
                      x={x}
                      y="33"
                      width="18"
                      height="64"
                      rx="2"
                      fill={col.hex}
                      stroke="rgba(0,0,0,0.22)"
                      strokeWidth="1"
                    />
                    <text
                      x={x + 9}
                      y="118"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill={isActive ? '#114b26' : '#64748b'}
                    >
                      B{idx + 1}
                    </text>
                  </g>
                );
              })}
              </svg>

              {/* Compact Anchored Mini Popover right at the clicked band */}
              {bandModalSlot !== null && (
                <div
                  className="el-band-popover"
                  style={{ left: `${activeBandAnchorPct}%` }}
                  role="dialog"
                  aria-label={`Pick color for ${bandLabels(bandModalSlot)}`}
                >
                  <div className="el-band-popover-head">
                    <span>{bandLabels(bandModalSlot)}</span>
                    <button type="button" className="el-band-popover-x" onClick={() => setBandModalSlot(null)} aria-label="Close">
                      &times;
                    </button>
                  </div>
                  <div className="el-band-popover-grid">
                    {allowedColorsForBand(bandModalSlot).map((c) => {
                      const active = bands[bandModalSlot] === c.id;
                      const sub =
                        bandModalSlot <= 2
                          ? `${c.digit}`
                          : bandModalSlot === 3
                          ? c.multLabel
                          : c.tol;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`el-band-mini-chip ${active ? 'active' : ''}`}
                          onClick={() => updateBandColor(c.id)}
                          title={`${c.name} (${sub})`}
                        >
                          <span className="el-band-mini-dot" style={{ background: c.hex }} />
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="el-resistor-readout">
              <div className="el-resistor-val">{resistorResult.formatted} <span>{resistorResult.tol}</span></div>
              <div className="el-resistor-range">Tolerance Range: <strong>{resistorResult.range}</strong></div>
            </div>
          </div>

          {/* Band Selector Buttons */}
          <div className="el-band-tabs">
            {activeIndices.map((slot, idx) => {
              const col = getColor(bands[slot]);
              return (
                <button
                  key={slot}
                  type="button"
                  className={`el-band-btn ${bandModalSlot === slot ? 'active' : ''}`}
                  onClick={() => openBandPicker(slot)}
                >
                  <span className="el-band-swatch" style={{ background: col.hex }} />
                  <span>
                    <small>Band {idx + 1} &middot; {bandLabels(slot)}</small>
                    <strong>{col.name}</strong>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Common PCB Presets */}
          <div className="el-presets-bar">
            <span>Common PCB Values:</span>
            <button type="button" className="el-preset-btn" onClick={() => { setBandCount(4); applyPreset(['brown', 'black', 'black', 'brown', 'gold']); }}>100 Ω</button>
            <button type="button" className="el-preset-btn" onClick={() => { setBandCount(4); applyPreset(['orange', 'orange', 'black', 'brown', 'gold']); }}>330 Ω</button>
            <button type="button" className="el-preset-btn" onClick={() => { setBandCount(4); applyPreset(['brown', 'black', 'black', 'red', 'gold']); }}>1 kΩ</button>
            <button type="button" className="el-preset-btn" onClick={() => { setBandCount(4); applyPreset(['yellow', 'violet', 'black', 'red', 'gold']); }}>4.7 kΩ</button>
            <button type="button" className="el-preset-btn" onClick={() => { setBandCount(4); applyPreset(['brown', 'black', 'black', 'orange', 'gold']); }}>10 kΩ</button>
            <button type="button" className="el-preset-btn" onClick={() => { setBandCount(4); applyPreset(['brown', 'black', 'black', 'yellow', 'gold']); }}>100 kΩ</button>
          </div>
        </section>
      )}

      {/* TOOL 2: SMD RESISTOR & CAPACITOR DECODER */}
      {activeTab === 'smd' && (
        <section className="el-tool-card el-adm-tab-stage">
          <div className="el-tool-head">
            <div>
              <h2>Visual SMD Component Decoder</h2>
              <p>Type the marking printed on an SMD resistor or ceramic capacitor (3-digit, 4-digit, R-notation, EIA-96).</p>
            </div>
            <div className="el-tool-mode-pills">
              <button
                type="button"
                className={`el-tool-pill ${smdMode === 'resistor' ? 'active' : ''}`}
                onClick={() => { setSmdMode('resistor'); setSmdCode('472'); }}
              >
                SMD Resistor
              </button>
              <button
                type="button"
                className={`el-tool-pill ${smdMode === 'capacitor' ? 'active' : ''}`}
                onClick={() => { setSmdMode('capacitor'); setSmdCode('104'); }}
              >
                SMD Capacitor
              </button>
            </div>
          </div>

          <div className="el-smd-stage">
            {/* Visual SMD Chip SVG */}
            <div className="el-smd-visual">
              <svg viewBox="0 0 280 140" className="el-smd-svg" role="img" aria-label="SMD chip marking preview">
                <defs>
                  <linearGradient id="smdPad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#cbd5e1" />
                    <stop offset="50%" stopColor="#f1f5f9" />
                    <stop offset="100%" stopColor="#94a3b8" />
                  </linearGradient>
                </defs>
                {/* Solder terminals */}
                <rect x="26" y="24" width="38" height="92" rx="8" fill="url(#smdPad)" stroke="#64748b" strokeWidth="1.5" />
                <rect x="216" y="24" width="38" height="92" rx="8" fill="url(#smdPad)" stroke="#64748b" strokeWidth="1.5" />
                {/* Body */}
                <rect
                  x="56"
                  y="24"
                  width="168"
                  height="92"
                  rx="4"
                  fill={smdMode === 'resistor' ? '#171c18' : '#b47b4e'}
                  stroke={smdMode === 'resistor' ? '#334136' : '#8c5a32'}
                  strokeWidth="2"
                />
                <text
                  x="140"
                  y="81"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="34"
                  fontWeight="800"
                  fontFamily="var(--el-mono), monospace"
                  letterSpacing="2"
                >
                  {(smdCode || '---').toUpperCase().slice(0, 5)}
                </text>
              </svg>
            </div>

            <div className="el-smd-controls">
              <label htmlFor="elSmdInput" style={{ fontSize: 13, fontWeight: 700, color: 'var(--el-muted)' }}>
                Enter Printed Marking Code
              </label>
              <input
                id="elSmdInput"
                type="text"
                className="el-input el-smd-input"
                maxLength={6}
                value={smdCode}
                onChange={(e) => setSmdCode(e.target.value)}
                placeholder={smdMode === 'resistor' ? 'e.g. 103, 4R7, 01C' : 'e.g. 104, 473, 222'}
              />

              <div className="el-smd-result">
                {smdDecoded ? (
                  <>
                    <div className="el-smd-result-val">{smdDecoded.main}</div>
                    <div className="el-smd-result-sub">{smdDecoded.detail}</div>
                  </>
                ) : (
                  <div className="el-smd-result-sub">Enter a valid {smdMode === 'resistor' ? '3/4-digit, R, or EIA-96 code' : '3-digit capacitor code (e.g. 104)'}.</div>
                )}
              </div>

              <div className="el-presets-bar" style={{ marginTop: 6 }}>
                <span>Try:</span>
                {(smdMode === 'resistor' ? ['000', '4R7', '102', '472', '103', '1002', '01C'] : ['101', '102', '103', '104', '224', '474']).map((p) => (
                  <button key={p} type="button" className="el-preset-btn" onClick={() => setSmdCode(p)}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TOOL 3: VISUAL COMPARATOR SIMULATOR (LM393 / LM358) */}
      {activeTab === 'comparator' && (
        <section className="el-tool-card el-adm-tab-stage">
          <div className="el-tool-head">
            <div>
              <h2>Visual Comparator Simulator (LM393 / LM358)</h2>
              <p>Test V+ vs V&minus; trip thresholds used in inverter AC protection, zero-cross, and sensor circuits.</p>
            </div>
            <div className="el-tool-mode-pills">
              <button
                type="button"
                className={`el-tool-pill ${compType === 'lm393' ? 'active' : ''}`}
                onClick={() => setCompType('lm393')}
              >
                LM393 (Open-Collector)
              </button>
              <button
                type="button"
                className={`el-tool-pill ${compType === 'lm358' ? 'active' : ''}`}
                onClick={() => setCompType('lm358')}
              >
                LM358 (Op-Amp)
              </button>
            </div>
          </div>

          <div className="el-comp-grid">
            {/* Interactive Schematic SVG */}
            <div className="el-comp-stage">
              <svg viewBox="0 0 340 175" className="el-comp-svg" role="img" aria-label="Comparator schematic">
                {/* Input lines */}
                <line x1="20" y1="62" x2="112" y2="62" stroke="#16a34a" strokeWidth="2.8" />
                <circle cx="20" cy="62" r="4.5" fill="#16a34a" />
                <text x="16" y="49" fontSize="12" fontWeight="800" fill="#114b26">V+ ({compVPlus || '0'}V)</text>

                <line x1="20" y1="114" x2="112" y2="114" stroke="#64748b" strokeWidth="2.8" />
                <circle cx="20" cy="114" r="4.5" fill="#64748b" />
                <text x="16" y="134" fontSize="12" fontWeight="800" fill="#475569">V&minus; ({compVMinus || '0'}V)</text>

                {/* Vcc & GND rails */}
                <line x1="158" y1="22" x2="158" y2="56" stroke="#114b26" strokeWidth="2" />
                <text x="158" y="15" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#114b26">Vcc {compVcc}V</text>
                <line x1="158" y1="120" x2="158" y2="152" stroke="#64748b" strokeWidth="2" />
                <text x="158" y="166" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#64748b">GND (0V)</text>

                {/* Pull-up resistor note for LM393 */}
                {compType === 'lm393' && (
                  <>
                    <line x1="244" y1="24" x2="244" y2="88" stroke="#114b26" strokeWidth="1.8" strokeDasharray="3 2" />
                    <rect x="234" y="42" width="20" height="26" rx="3" fill="#ffffff" stroke="#114b26" strokeWidth="1.6" />
                    <text x="260" y="59" fontSize="10.5" fontWeight="700" fill="#114b26">4.7kΩ Pull-up</text>
                  </>
                )}

                {/* Comparator Triangle */}
                <polygon points="112,38 112,138 214,88" fill="#ffffff" stroke="#114b26" strokeWidth="2.8" strokeLinejoin="round" />
                <text x="126" y="68" fontSize="18" fontWeight="800" fill="#16a34a">+</text>
                <text x="127" y="121" fontSize="20" fontWeight="800" fill="#475569">&minus;</text>
                <text x="152" y="92" textAnchor="middle" fontSize="11" fontWeight="800" fill="#64748b">
                  {compType.toUpperCase()}
                </text>

                {/* Output line + LED indicator */}
                <line
                  x1="214"
                  y1="88"
                  x2="292"
                  y2="88"
                  stroke={compState?.isHigh ? '#16a34a' : '#dc2626'}
                  strokeWidth="3"
                />
                <circle
                  cx="302"
                  cy="88"
                  r="14"
                  fill={compState?.isHigh ? '#22c55e' : '#fee2e2'}
                  stroke={compState?.isHigh ? '#15803d' : '#dc2626'}
                  strokeWidth="2.5"
                />
                <text
                  x="302"
                  y="92"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill={compState?.isHigh ? '#ffffff' : '#991b1b'}
                >
                  {compState?.isHigh ? 'HI' : 'LO'}
                </text>
              </svg>

              <div className="el-comp-readout">
                <div className={`el-comp-state ${compState?.isHigh ? 'is-high' : 'is-low'}`}>
                  {compState?.isHigh
                    ? `OUTPUT: HIGH (~${compState.outV.toFixed(1)}V)`
                    : 'OUTPUT: LOW (0V / GND)'}
                </div>
                <div className="el-resistor-range">
                  {compState
                    ? compState.isHigh
                      ? `V+ is higher than V− by +${Math.abs(compState.diff).toFixed(2)}V`
                      : `V− is higher than V+ by ${Math.abs(compState.diff).toFixed(2)}V`
                    : 'Enter valid voltages'}
                </div>
              </div>
            </div>

            {/* Interactive Controls */}
            <div className="el-comp-controls">
              <div className="el-form-group">
                <label>Supply Voltage (Vcc)</label>
                <div className="el-presets-bar">
                  {[3.3, 5, 12, 15].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`el-preset-btn ${compVcc === v ? 'active' : ''}`}
                      onClick={() => setCompVcc(v)}
                    >
                      {v}V
                    </button>
                  ))}
                </div>
              </div>

              <div className="el-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ marginBottom: 0 }}>V+ (Non-Inverting Input)</label>
                  <strong style={{ fontFamily: 'var(--el-mono)', color: '#16a34a' }}>{compVPlus || 0}V</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={compVcc}
                  step={0.1}
                  value={Math.min(compVcc, Number(compVPlus) || 0)}
                  onChange={(e) => setCompVPlus(e.target.value)}
                  className="el-comp-slider"
                />
                <input
                  type="number"
                  step="0.1"
                  className="el-input"
                  value={compVPlus}
                  onChange={(e) => setCompVPlus(e.target.value)}
                />
              </div>

              <div className="el-form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <label style={{ marginBottom: 0 }}>V&minus; (Inverting / Reference)</label>
                  <strong style={{ fontFamily: 'var(--el-mono)', color: 'var(--el-dark)' }}>{compVMinus || 0}V</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={compVcc}
                  step={0.1}
                  value={Math.min(compVcc, Number(compVMinus) || 0)}
                  onChange={(e) => setCompVMinus(e.target.value)}
                  className="el-comp-slider"
                />
                <input
                  type="number"
                  step="0.1"
                  className="el-input"
                  value={compVMinus}
                  onChange={(e) => setCompVMinus(e.target.value)}
                />
              </div>

              <div className="el-presets-bar">
                <span>PCB Test Cases:</span>
                <button type="button" className="el-preset-btn" onClick={() => { setCompVcc(5); setCompVPlus('3.2'); setCompVMinus('2.5'); }}>Normal (HIGH)</button>
                <button type="button" className="el-preset-btn" onClick={() => { setCompVcc(5); setCompVPlus('1.8'); setCompVMinus('2.5'); }}>Over-Current Trip (LOW)</button>
                <button type="button" className="el-preset-btn" onClick={() => { setCompVcc(15); setCompVPlus('4.1'); setCompVMinus('3.3'); }}>15V Gate OK</button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TOOL 4: VOLTAGE DIVIDER & OHM'S LAW */}
      {activeTab === 'divider' && (
        <section className="el-tool-card el-adm-tab-stage">
          <div className="el-tool-head">
            <div>
              <h2>Voltage Divider &amp; Ohm&apos;s Law Calculator</h2>
              <p>Verify MCU ADC sensor divider voltages and current limits during board-level diagnostics.</p>
            </div>
          </div>

          <div className="el-divider-grid">
            <div className="el-divider-panel">
              <h3>ADC / Sensor Voltage Divider</h3>
              <svg viewBox="0 0 260 150" className="el-divider-svg" role="img" aria-label="Voltage divider schematic">
                <line x1="60" y1="24" x2="150" y2="24" stroke="#114b26" strokeWidth="2.5" />
                <circle cx="54" cy="24" r="5" fill="#114b26" />
                <text x="16" y="28" fontSize="12" fontWeight="700" fill="#0e1710">Vin</text>

                <line x1="150" y1="24" x2="150" y2="42" stroke="#114b26" strokeWidth="2.5" />
                <rect x="134" y="42" width="32" height="24" rx="4" fill="#e7f5ea" stroke="#114b26" strokeWidth="2" />
                <text x="150" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#114b26">R1</text>

                <line x1="150" y1="66" x2="150" y2="86" stroke="#114b26" strokeWidth="2.5" />
                <line x1="150" y1="76" x2="210" y2="76" stroke="#16a34a" strokeWidth="2.5" />
                <circle cx="215" cy="76" r="5" fill="#16a34a" />
                <text x="225" y="80" fontSize="12" fontWeight="800" fill="#114b26">Vout</text>

                <rect x="134" y="86" width="32" height="24" rx="4" fill="#e7f5ea" stroke="#114b26" strokeWidth="2" />
                <text x="150" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#114b26">R2</text>

                <line x1="150" y1="110" x2="150" y2="128" stroke="#114b26" strokeWidth="2.5" />
                <line x1="132" y1="128" x2="168" y2="128" stroke="#114b26" strokeWidth="2.5" />
                <line x1="140" y1="134" x2="160" y2="134" stroke="#114b26" strokeWidth="2" />
                <text x="176" y="133" fontSize="11" fontWeight="700" fill="#64748b">GND</text>
              </svg>

              <div className="el-modal-grid" style={{ marginTop: 10 }}>
                <div className="el-form-group">
                  <label>Vin (Volts)</label>
                  <input type="number" step="any" className="el-input" value={vin} onChange={(e) => setVin(e.target.value)} />
                </div>
                <div className="el-form-group">
                  <label>R1 (kΩ)</label>
                  <input type="number" step="any" className="el-input" value={r1} onChange={(e) => setR1(e.target.value)} />
                </div>
                <div className="el-form-group">
                  <label>R2 (kΩ)</label>
                  <input type="number" step="any" className="el-input" value={r2} onChange={(e) => setR2(e.target.value)} />
                </div>
              </div>

              <div className="el-smd-result">
                <div className="el-smd-result-val">
                  Vout = {dividerVout !== null ? `${dividerVout.toFixed(3)} V` : '—'}
                </div>
                <div className="el-smd-result-sub">Formula: Vout = Vin × R2 / (R1 + R2)</div>
              </div>
            </div>

            <div className="el-divider-panel">
              <h3>Ohm&apos;s Law &amp; Power Load</h3>
              <p style={{ fontSize: 13, color: 'var(--el-muted)', margin: '4px 0 14px' }}>
                Calculate resistor current &amp; wattage dissipation before replacing burnt board resistors.
              </p>
              <div className="el-modal-grid">
                <div className="el-form-group">
                  <label>Voltage (V)</label>
                  <input type="number" step="any" className="el-input" value={ohmV} onChange={(e) => setOhmV(e.target.value)} />
                </div>
                <div className="el-form-group">
                  <label>Resistance (Ω)</label>
                  <input type="number" step="any" className="el-input" value={ohmR} onChange={(e) => setOhmR(e.target.value)} />
                </div>
              </div>
              <div className="el-smd-result" style={{ marginTop: 10 }}>
                <div className="el-smd-result-val">
                  {ohmSolved ? `${ohmSolved.currentMa.toFixed(2)} mA` : '—'}
                </div>
                <div className="el-smd-result-sub">
                  Power Dissipation:{' '}
                  <strong>
                    {ohmSolved
                      ? ohmSolved.powerMw >= 1000
                        ? `${(ohmSolved.powerMw / 1000).toFixed(2)} W`
                        : `${ohmSolved.powerMw.toFixed(1)} mW`
                      : '—'}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Related Tools shown cleanly below the active tool */}
      {activeTab !== null && (
        <section className="el-tools-related">
          <div className="el-tools-related-head">
            <h3>More PCB Technician Tools</h3>
            <p>Switch directly to another bench utility</p>
          </div>
          <div className="el-tools-related-grid">
            {toolCards
              .filter((tc) => tc.id !== activeTab)
              .map((tc) => (
                <button
                  key={tc.id}
                  type="button"
                  className="el-tools-hub-card el-tools-rel-card"
                  onClick={() => openTool(tc.id)}
                >
                  <div className="el-tools-hub-visual is-compact">
                    {tc.icon}
                  </div>
                  <div className="el-tools-hub-meta">
                    <h3>{tc.title}</h3>
                    <div className="el-tools-hub-foot">
                      <span className="el-adm-brand-tag">{tc.tag}</span>
                      <span className="el-tools-hub-cta">Open &rarr;</span>
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
