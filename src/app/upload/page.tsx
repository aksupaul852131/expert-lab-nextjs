'use client';

import React, { useState } from 'react';

export default function UploadPage() {
  const [fileName, setFileName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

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
            <div className="el-zig-row">
              <div className="el-zig-side">
                <strong>2 Years Ago</strong>
                <p>Started from 0 files reading inverter AC EEPROMs on our repair bench.</p>
              </div>
              <span className="el-zig-dot" />
              <div className="el-zig-side" />
            </div>
            <div className="el-zig-row">
              <div className="el-zig-side" />
              <span className="el-zig-dot" />
              <div className="el-zig-side">
                <strong>Year 1 — Expansion</strong>
                <p>Added Voltas, Bluestar, Haier, Godrej, LG, and Whirlpool PCB dumps.</p>
              </div>
            </div>
            <div className="el-zig-row">
              <div className="el-zig-side">
                <strong>Today — Expert Lab</strong>
                <p>Organized repository with checksum verification and 24-hour delivery.</p>
              </div>
              <span className="el-zig-dot" />
              <div className="el-zig-side" />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
