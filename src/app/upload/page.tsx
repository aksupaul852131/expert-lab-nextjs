'use client';

import React, { useEffect, useState } from 'react';

export default function UploadPage() {
  const [fileName, setFileName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const rows = Array.from(document.querySelectorAll('.el-zig-row'));
    if (!rows.length) return;
    if (typeof IntersectionObserver === 'undefined') {
      rows.forEach((r) => r.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -20px 0px' }
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  const handleFilePick = (file: File | null) => {
    setErrorMsg('');
    setStatusMsg('');
    setProgress(0);
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Max file size is 5 MB.');
      return;
    }
    setSelectedFile(file);
    if (!fileName) setFileName(file.name.replace(/\.[^.]+$/, ''));
  };

  const simulateUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select an EEPROM or MCU file (.BIN, .HEX, .ROM, .MOT, .EEP).');
      return;
    }
    setErrorMsg('');
    setStatusMsg('');
    setProgress(8);
    const stepMs = Math.max(40, Math.min(180, Math.round(selectedFile.size / 16000)));
    let pct = 8;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 12);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        setStatusMsg(`"${selectedFile.name}" (${(selectedFile.size / 1024).toFixed(1)} KB) validated for lab review.`);
      }
    }, stepMs);
  };

  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container">
          <h1>Contribute &amp; <span className="el-hero-accent">Archive</span></h1>
          <p>Submit unlocked EEPROM or MCU reads and explore our 2-year collection timeline.</p>
        </div>
      </div>

      <div className="el-container">

        <div className="el-upload-layout">
          <form className="el-upload-card-full" onSubmit={simulateUpload}>
            <div className="el-upload-fields-row">
              <div className="el-form-group">
                <label htmlFor="elUpFileName">File Name</label>
                <input id="elUpFileName" type="text" className="el-input" placeholder="e.g. MITE72PG REV1.4 24C04 EEPROM" value={fileName} onChange={(e) => setFileName(e.target.value)} required />
              </div>
              <div className="el-form-group">
                <label htmlFor="elUpBrand">Brand Name</label>
                <input id="elUpBrand" type="text" className="el-input" placeholder="e.g. VOLTAS, LG, DAIKIN" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
              </div>
            </div>

            <label className="el-dropzone" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <input type="file" accept=".bin,.hex,.rom,.mot,.eep" style={{ display: 'none' }} onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)} />
              <span className="el-dropzone-title">{selectedFile ? selectedFile.name : 'Drag & drop EEPROM or MCU file here'}</span>
              <span className="el-dropzone-sub">or click to browse (.BIN, .HEX, .ROM, .MOT, .EEP · Max 5 MB)</span>
            </label>

            {progress > 0 && (
              <div className="el-progress-wrap">
                <div className="el-progress-track">
                  <div className="el-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <div className="el-progress-meta">
                  <span>{progress < 100 ? 'Validating...' : 'Complete'}</span>
                  <span>{progress}%</span>
                </div>
              </div>
            )}

            {errorMsg && <div className="el-alert el-alert-error" style={{ marginTop: 14 }}>{errorMsg}</div>}
            {statusMsg && <div className="el-success-box" style={{ marginTop: 14 }}>{statusMsg}</div>}

            <button type="submit" className="el-btn el-btn-primary" style={{ width: '100%', marginTop: 18 }}>
              Upload Firmware
            </button>
          </form>

          <aside className="el-upload-aside">
            <div className="el-archive-card">
              <div className="el-archive-top">
                <span className="el-archive-pill">Archive &amp; Disclaimer</span>
              </div>
              <p className="el-archive-desc">
                Most files in this catalog are user-contributed alongside dumps read in our lab. Expert Lab is not responsible for the contents or outcome of user-submitted reads — always backup your original IC and verify Chip ID before flashing.
              </p>
              <ul className="el-archive-list">
                <li><span className="el-arch-chk">&#10003;</span> Formats: .BIN, .HEX, .ROM, .MOT, .EEP</li>
                <li><span className="el-arch-chk">&#10003;</span> Max file size: 5 MB</li>
                <li><span className="el-arch-chk">&#10003;</span> Only upload unlocked / tested reads</li>
              </ul>
            </div>
          </aside>
        </div>

        <section className="el-doc-section">
          <div className="el-doc-head">
            <h2>2-Year Archive Journey</h2>
            <p>From 0 files two years ago to a verified community &amp; lab archive.</p>
          </div>
          <div className="el-zig-timeline">
            <div className="el-zig-traveler" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" /></svg>
            </div>

            <div className="el-zig-row is-right">
              <div className="el-zig-year">2 Years Ago</div>
              <span className="el-zig-dot" />
              <div className="el-zig-content">
                <h3>Started from 0</h3>
                <p>Began reading &amp; archiving inverter AC EEPROMs on our repair bench.</p>
              </div>
            </div>

            <div className="el-zig-row is-left">
              <div className="el-zig-content">
                <h3>Multi-Brand Expansion</h3>
                <p>Added Voltas, Bluestar, Haier, Godrej, LG, and Whirlpool PCB dumps.</p>
              </div>
              <span className="el-zig-dot" />
              <div className="el-zig-year">Year 1</div>
            </div>

            <div className="el-zig-row is-right">
              <div className="el-zig-year">Today</div>
              <span className="el-zig-dot" />
              <div className="el-zig-content">
                <h3>Expert Lab Archive</h3>
                <p>Organized repository with checksum verification and 24-hour delivery.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
