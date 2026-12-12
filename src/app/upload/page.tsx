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
    <main className="el-main el-page-main">
      <div className="el-container">
        <div className="el-page-header" style={{ paddingTop: 32 }}>
          <h1>Contribute &amp; Archive</h1>
          <p>Submit unlocked EEPROM or MCU reads and explore our 2-year collection timeline.</p>
        </div>

        <div className="el-upload-layout" style={{ marginBottom: 48 }}>
          <form className="el-card" style={{ padding: 28 }} onSubmit={simulateUpload}>
            <div className="el-form-group">
              <label htmlFor="elUpFileName">File Name</label>
              <input id="elUpFileName" type="text" className="el-input" placeholder="e.g. MITE72PG REV1.4 24C04 EEPROM" value={fileName} onChange={(e) => setFileName(e.target.value)} required />
            </div>
            <div className="el-form-group">
              <label htmlFor="elUpBrand">Brand Name</label>
              <input id="elUpBrand" type="text" className="el-input" placeholder="e.g. VOLTAS, LG, DAIKIN" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
            </div>
            <label className="el-dropzone" style={{ cursor: 'pointer' }}>
              <input type="file" accept=".bin,.hex,.rom,.mot,.eep" style={{ display: 'none' }} onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)} />
              <strong>{selectedFile ? selectedFile.name : 'Drag & drop EEPROM or MCU file here'}</strong>
              <span>or click to browse (.BIN, .HEX, .ROM, .MOT, .EEP · Max 5 MB)</span>
            </label>
            {progress > 0 && (
              <div style={{ margin: '14px 0', background: 'var(--el-surface)', borderRadius: 999, overflow: 'hidden', height: 10 }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'var(--el-accent)', transition: 'width 0.15s' }} />
              </div>
            )}
            {errorMsg && <div className="el-alert el-alert-error">{errorMsg}</div>}
            {statusMsg && <div className="el-alert el-alert-success">{statusMsg}</div>}
            <button type="submit" className="el-btn el-btn-primary" style={{ width: '100%', marginTop: 14 }}>
              Upload Firmware
            </button>
          </form>

          <aside className="el-card" style={{ padding: 26 }}>
            <h3 style={{ margin: '0 0 10px' }}>Archive &amp; Disclaimer</h3>
            <p style={{ fontSize: 14, color: 'var(--el-muted)', lineHeight: 1.65 }}>
              Most files in this catalog are user-contributed alongside dumps read in our lab. Expert Lab is not responsible for the contents or outcome of user-submitted reads — always backup your original IC and verify Chip ID before flashing.
            </p>
            <ul style={{ marginTop: 14, paddingLeft: 18, fontSize: 13.5, lineHeight: 1.8 }}>
              <li>Formats: .BIN, .HEX, .ROM, .MOT, .EEP</li>
              <li>Max file size: 5 MB</li>
              <li>Only upload unlocked / tested reads</li>
            </ul>
          </aside>
        </div>

        <section className="el-timeline-section" style={{ marginBottom: 64 }}>
          <div className="el-timeline-head">
            <h2>2-Year Archive Journey</h2>
            <p>From 0 files two years ago to a verified community &amp; lab archive.</p>
          </div>
          <div className="el-timeline-track">
            <div className="el-tl-item">
              <span className="el-tl-year">2 Years Ago</span>
              <h4>Started from 0</h4>
              <p>Began reading &amp; archiving inverter AC EEPROMs on our repair bench.</p>
            </div>
            <div className="el-tl-item">
              <span className="el-tl-year">Year 1</span>
              <h4>Multi-Brand Expansion</h4>
              <p>Added Voltas, Bluestar, Haier, Godrej, LG, and Whirlpool PCB dumps.</p>
            </div>
            <div className="el-tl-item">
              <span className="el-tl-year">Today</span>
              <h4>Expert Lab Archive</h4>
              <p>Organized repository with checksum verification and 24-hour delivery.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
