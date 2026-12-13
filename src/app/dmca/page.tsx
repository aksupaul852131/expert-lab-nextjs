import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import PageSidebar from '@/components/PageSidebar';

export const metadata: Metadata = { title: 'DMCA & Takedown Policy — Expert Lab' };

export default function DmcaPage() {
  return (
    <main className="el-main">
      <div className="el-container">
        <nav className="el-breadcrumb" aria-label="Breadcrumb" style={{ paddingTop: 28 }}>
          <Link href="/">Catalog</Link><span>/</span><span className="el-breadcrumb-current">DMCA &amp; Takedown Policy</span>
        </nav>
        <div className="el-page-split">
          <div className="el-page-main-col">
            <article className="el-legal-card">
          <h1>DMCA &amp; Copyright Takedown Policy</h1>
          <p className="el-legal-updated">Expert Lab &middot; Fast-Track Rightsholder Removal</p>
          <p>If you are a copyright owner or authorized representative and believe any file on Expert Lab infringes your rights, email <strong>dev.smartcare@gmail.com</strong> with the item URL(s). Valid requests are reviewed and removed within <strong>24 to 48 hours</strong>.</p>
            </article>
          </div>
          <PageSidebar />
        </div>
      </div>
    </main>
  );
}
