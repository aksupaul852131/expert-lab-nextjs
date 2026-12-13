import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import PageSidebar from '@/components/PageSidebar';

export const metadata: Metadata = { title: 'Refund & Delivery Policy — Expert Lab' };

export default function RefundPage() {
  return (
    <main className="el-main">
      <div className="el-container">
        <nav className="el-breadcrumb" aria-label="Breadcrumb" style={{ paddingTop: 28 }}>
          <Link href="/">Catalog</Link><span>/</span><span className="el-breadcrumb-current">Refund &amp; Delivery Policy</span>
        </nav>
        <div className="el-page-split">
          <div className="el-page-main-col">
            <article className="el-legal-card">
          <h1>Refund &amp; Delivery Policy</h1>
          <p className="el-legal-updated">Expert Lab &middot; Digital Delivery</p>
          <h2>1. Instant Digital Delivery</h2>
          <p>All files are delivered digitally immediately after payment via Razorpay and remain active for <strong>24 hours</strong>.</p>
          <h2>2. Non-Refundable Digital Goods</h2>
          <p>Orders are generally non-refundable once download access is granted, except in cases of corrupted/unreadable archives or duplicate charges verified by <strong>dev.smartcare@gmail.com</strong> within 48 hours.</p>
            </article>
          </div>
          <PageSidebar />
        </div>
      </div>
    </main>
  );
}
