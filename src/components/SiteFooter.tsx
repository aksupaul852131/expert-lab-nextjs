'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function SiteFooter({ userName }: { userName?: string | null }) {
  const pathname = usePathname();
  const [scrollPct, setScrollPct] = useState(0);
  const [showTop, setShowTop] = useState(false);

  const isStandaloneAuth = pathname.startsWith('/admin') || pathname === '/maintenance' || (pathname === '/my-account' && !userName);

  useEffect(() => {
    if (isStandaloneAuth) return;
    const onScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
      const y = window.scrollY || doc.scrollTop || 0;
      setScrollPct(Math.min(100, Math.round((y / max) * 100)));
      setShowTop(y > 260);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [isStandaloneAuth]);

  if (isStandaloneAuth) {
    return null;
  }

  return (
    <>
      <footer className="el-footer">
        <div className="el-container">
          <div className="el-footer-grid">
            <div className="el-footer-brand-col">
              <Link href="/" className="el-brand">
                <img src="/assets/logo.png" alt="Expert Lab" className="el-brand-logo" width={32} height={32} />
                <span>Expert Lab</span>
              </Link>
              <p className="el-footer-desc">
                Independent technical repair &amp; diagnostic reference archive for inverter AC PCBs, appliance boards, and embedded controllers. Brand names indicate hardware compatibility only.
              </p>
            </div>

            <div className="el-footer-col">
              <h4>Platform</h4>
              <Link href="/">Firmware Catalog</Link>
              <Link href="/tools">PCB Technician Tools</Link>
              <Link href="/sensors">AC Sensor Values</Link>
              <Link href="/software">Flashing Software</Link>
              <Link href="/upload">Upload Firmware</Link>
              <Link href="/how-it-works">How It Works</Link>
              <Link href="/my-account">My Account</Link>
            </div>

            <div className="el-footer-col">
              <h4>Legal</h4>
              <Link href="/terms">Terms of Service</Link>
              <Link href="/privacy-policy">Privacy Policy</Link>
              <Link href="/refund-policy">Refund Policy</Link>
              <Link href="/dmca">DMCA &amp; Takedown</Link>
            </div>

            <div className="el-footer-wordmark-col">
              <div className="el-footer-big-brand">Expert Lab</div>
              <span className="el-footer-big-sub">dev.smartcare@gmail.com</span>
            </div>
          </div>

          <div className="el-footer-bottom">
            <span>&copy; {new Date().getFullYear()} Expert Lab. Independent Repair Archive.</span>
            <span>
              Not affiliated with any OEM brand &middot;{' '}
              <Link href="/dmca" style={{ color: 'inherit', textDecoration: 'underline' }}>Report / DMCA</Link>
            </span>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className={`el-scroll-top-btn ${showTop ? 'is-visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        title="Back to top"
      >
        <span className="el-scroll-top-fill" style={{ height: `${scrollPct}%` }} aria-hidden="true" />
        <svg className="el-scroll-top-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m18 15-6-6-6 6" />
        </svg>
      </button>
    </>
  );
}
