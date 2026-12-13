import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import PageSidebar from '@/components/PageSidebar';

export const metadata: Metadata = { title: 'Privacy Policy — Expert Lab' };

export default function PrivacyPage() {
  return (
    <main className="el-main">
      <div className="el-container">
        <nav className="el-breadcrumb" aria-label="Breadcrumb" style={{ paddingTop: 28 }}>
          <Link href="/">Catalog</Link><span>/</span><span className="el-breadcrumb-current">Privacy Policy</span>
        </nav>
        <div className="el-page-split">
          <div className="el-page-main-col">
            <article className="el-legal-card">
          <h1>Privacy Policy</h1>
          <p className="el-legal-updated">Expert Lab &middot; Privacy Notice</p>
          <p>Expert Lab collects only the minimum information required to process digital orders and deliver your 24-hour archive links.</p>
          <h2>1. Information We Collect</h2>
          <ul>
            <li><strong>Account &amp; Order Details:</strong> Name, email address, and phone number for receipt &amp; account access.</li>
            <li><strong>Payments:</strong> Processed securely via Razorpay; we never store card or UPI credentials.</li>
          </ul>
          <h2>2. Contact</h2>
          <p>For data deletion requests, email <strong>dev.smartcare@gmail.com</strong>.</p>
            </article>
          </div>
          <PageSidebar />
        </div>
      </div>
    </main>
  );
}
