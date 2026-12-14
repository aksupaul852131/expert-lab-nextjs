import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import PageSidebar from '@/components/PageSidebar';

export const metadata: Metadata = { title: 'Terms of Service — Expert Lab' };

export default function TermsPage() {
  return (
    <main className="el-main">
      <div className="el-container">
        <nav className="el-breadcrumb" aria-label="Breadcrumb" style={{ paddingTop: 28 }}>
          <Link href="/">Catalog</Link><span>/</span><span className="el-breadcrumb-current">Terms of Service</span>
        </nav>
        <div className="el-page-split">
          <div className="el-page-main-col">
            <article className="el-legal-card">
          <h1>Terms of Service</h1>
          <p className="el-legal-updated">Expert Lab &middot; Independent PCB Repair Archive</p>
          <p>By accessing or using Expert Lab, you agree to the following terms governing our independent PCB repair, diagnostic reference, and technical archive platform.</p>
          <h2>1. Independent Repair &amp; Diagnostic Archive</h2>
          <p>Expert Lab operates as an independent technical archive providing lab-verified and technician-contributed PCB memory reads strictly for <strong>electronic repair, hardware diagnostics, board recovery, and educational reference</strong>. Fees cover archive organization, indexing, checksum verification, and repair support infrastructure.</p>
          <h2>2. Trademarks &amp; Brand Compatibility</h2>
          <p>All appliance, HVAC, and semiconductor brand names are the trademarks of their respective owners and are used <strong>solely for hardware compatibility identification</strong>. Expert Lab is not affiliated with or endorsed by any manufacturer.</p>
          <h2>3. Technician Responsibility &amp; Backup</h2>
          <ul>
            <li>Always read and save a full backup of your original IC before writing any file.</li>
            <li>Verify exact PCB revision, IC part number, pinout, and checksum prior to flashing.</li>
          </ul>
          <h2>4. Intellectual Property &amp; Takedown</h2>
          <p>Please see our <Link href="/dmca" style={{ color: 'var(--el-accent)', fontWeight: 700 }}>DMCA &amp; Takedown Policy</Link> or contact <strong>dev.smartcare@gmail.com</strong>.</p>
            </article>
          </div>
          <PageSidebar />
        </div>
      </div>
    </main>
  );
}
