'use client';

import React from 'react';
import Link from 'next/link';

export default function AuthSplitShell({
  children,
  badge = 'Verified PCB Archive',
  headline = 'Verified Repair Firmware',
  subline = 'Instant 24-hour signed downloads for EEPROM dumps, MCU packages, and diagnostic reference files.',
}: {
  children: React.ReactNode;
  badge?: string;
  headline?: string;
  subline?: string;
}) {
  return (
    <div className="el-split-auth">
      <div className="el-split-left">
        <div className="el-split-top">
          <Link href="/" className="el-brand" style={{ color: 'var(--el-dark)' }}>
            <img src="/assets/logo.png" alt="Expert Lab" className="el-brand-logo" width={28} height={28} />
            <span>Expert Lab</span>
          </Link>
          <Link href="/" className="el-split-back">&larr; Catalog</Link>
        </div>

        <div className="el-split-form-wrap">{children}</div>

        <div className="el-split-foot">
          <div className="el-split-foot-links">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <span>&middot;</span>
            <Link href="/terms">Terms of Service</Link>
          </div>
          <span>&copy; {new Date().getFullYear()} Expert Lab</span>
        </div>
      </div>

      <div className="el-split-right" aria-hidden="true">
        <div className="el-split-visual-card">
          <div className="el-split-orbit el-orbit-outer" />
          <div className="el-split-orbit el-orbit-inner" />

          <div className="el-split-center-shield">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>

          <span className="el-split-float-pill el-fp-1">VOLTAS</span>
          <span className="el-split-float-pill el-fp-2">SAMSUNG</span>
          <span className="el-split-float-pill el-fp-3">DAIKIN</span>
          <span className="el-split-float-pill el-fp-4">24C16</span>
          <span className="el-split-float-pill el-fp-5">78F1201</span>
          <span className="el-split-float-pill el-fp-6">LG</span>

          <div className="el-split-visual-copy">
            <span className="el-split-visual-badge">{badge}</span>
            <h2>{headline}</h2>
            <p>{subline}</p>
            <div className="el-split-dots">
              <span />
              <span className="is-active" />
              <span />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
