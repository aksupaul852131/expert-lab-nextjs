import React from 'react';
import Link from 'next/link';

export default function PageSidebar() {
  return (
    <aside className="el-page-side-col" aria-label="Technician Tools and Quick Links">
      <div className="el-side-widget">
        <div className="el-side-widget-head">
          <span className="el-adm-brand-tag">Bench Utilities</span>
          <h3>PCB Technician Tools</h3>
          <p>Interactive visual calculators for fast board-level diagnostics.</p>
        </div>

        <div className="el-side-tool-list">
          <Link href="/sensors" className="el-side-tool-link">
            <span className="el-side-tool-dot" />
            <div>
              <strong>AC Sensor Values</strong>
              <span>44 Inverter PCB NTC tables</span>
            </div>
            <span className="el-side-arrow">&rarr;</span>
          </Link>

          <Link href="/tools" className="el-side-tool-link">
            <span className="el-side-tool-dot" />
            <div>
              <strong>Resistor Color Code</strong>
              <span>4 &amp; 5-Band clickable diagram</span>
            </div>
            <span className="el-side-arrow">&rarr;</span>
          </Link>

          <Link href="/tools" className="el-side-tool-link">
            <span className="el-side-tool-dot" />
            <div>
              <strong>SMD Code Decoder</strong>
              <span>3/4-Digit, EIA-96 &amp; Capacitors</span>
            </div>
            <span className="el-side-arrow">&rarr;</span>
          </Link>

          <Link href="/tools" className="el-side-tool-link">
            <span className="el-side-tool-dot" />
            <div>
              <strong>Comparator Simulator</strong>
              <span>LM393 / LM358 trip threshold</span>
            </div>
            <span className="el-side-arrow">&rarr;</span>
          </Link>

          <Link href="/tools" className="el-side-tool-link">
            <span className="el-side-tool-dot" />
            <div>
              <strong>Voltage Divider &amp; Ohm&apos;s</strong>
              <span>ADC Vout, current &amp; wattage</span>
            </div>
            <span className="el-side-arrow">&rarr;</span>
          </Link>
        </div>

        <Link href="/tools" className="el-btn el-btn-primary el-btn-sm" style={{ width: '100%', marginTop: 12 }}>
          Open All Tools &rarr;
        </Link>
      </div>

      <div className="el-side-widget el-side-promo">
        <div className="el-side-promo-badge">10% OFF</div>
        <h3>Archive Coupon: <code>10LAB</code></h3>
        <p>Apply code <strong>10LAB</strong> at checkout for 10% off any EEPROM or MCU package.</p>
        <div className="el-side-quick-links">
          <Link href="/">Browse Catalog</Link>
          <Link href="/software">Flashing Software</Link>
          <Link href="/upload">Upload Firmware</Link>
          <Link href="/my-account">My Account</Link>
        </div>
      </div>
    </aside>
  );
}
