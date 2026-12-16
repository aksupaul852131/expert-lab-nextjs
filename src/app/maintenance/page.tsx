import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Under Maintenance — Expert Lab',
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <main className="el-maint-screen">
      <div className="el-maint-card">
        <div className="el-maint-brand">
          <img src="/assets/logo.png" alt="Expert Lab" width={36} height={36} />
          <span>Expert Lab</span>
        </div>

        <div className="el-maint-badge">Temporary Notice</div>
        <h1>Website Under Maintenance</h1>
        <p>
          We are currently performing scheduled updates and system improvements to serve you better.
          All firmware archives, technician tools, and orders will be back online shortly.
        </p>

        <div className="el-maint-info">
          <div>
            <span>Status</span>
            <strong>Upgrading Systems</strong>
          </div>
          <div>
            <span>Support</span>
            <a href="mailto:dev.smartcare@gmail.com">dev.smartcare@gmail.com</a>
          </div>
        </div>
      </div>
    </main>
  );
}
