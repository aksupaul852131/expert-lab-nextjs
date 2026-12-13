import React from 'react';

export default function ExpertLabLoader({ label = 'Loading Expert Lab...' }: { label?: string }) {
  return (
    <div className="el-loader-screen" role="status" aria-live="polite">
      <div className="el-loader-emblem">
        <span className="el-loader-ring" aria-hidden="true" />
        <div className="el-loader-logo-box" aria-hidden="true">
          <div className="el-loader-logo-mint" />
          <div className="el-loader-logo-base" />
        </div>
      </div>
      <span className="el-loader-text">{label}</span>
    </div>
  );
}
