import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import PageSidebar from '@/components/PageSidebar';

export const metadata: Metadata = {
  title: 'How It Works — Expert Lab',
};

export default function HowItWorksPage() {
  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container">
          <h1>How Expert Lab Works</h1>
          <p>Search by PCB board or IC part number, access the archive, and flash safely.</p>
        </div>
      </div>

      <div className="el-container">
        <div className="el-page-split">
          <div className="el-page-main-col">
            <div className="el-steps-grid" style={{ marginBottom: 32 }}>
          <div className="el-step-card">
            <div className="el-step-num">1</div>
            <h3>Find Your PCB / IC</h3>
            <p>Search by brand, PCB revision, or chip part number (TMS320F, 78F1201, 24C04, 24C16).</p>
          </div>
          <div className="el-step-card">
            <div className="el-step-num">2</div>
            <h3>Instant Checkout</h3>
            <p>Pay archive management fee via UPI, Card, or NetBanking with Razorpay.</p>
          </div>
          <div className="el-step-card">
            <div className="el-step-num">3</div>
            <h3>24h Signed Download</h3>
            <p>Download immediately on confirmation, via email receipt, or in My Account.</p>
          </div>
        </div>

            <div style={{ marginBottom: 40 }}>
              <Link href="/" className="el-btn el-btn-primary">Browse Catalog</Link>
            </div>
          </div>
          <PageSidebar />
        </div>
      </div>
    </main>
  );
}
