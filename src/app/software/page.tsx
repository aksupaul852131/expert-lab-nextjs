import React from 'react';
import type { Metadata } from 'next';
import PageSidebar from '@/components/PageSidebar';

export const metadata: Metadata = {
  title: 'Flashing Software & Tools — Expert Lab',
};

const SOFTWARE_LIST = [
  { name: 'Renesas Flash Programmer', vendor: 'Renesas Electronics', logo: '/assets/sw-logos/renesas.png', mcus: 'RL78 & RX Series', url: 'https://www.renesas.com/us/en/software-tool/renesas-flash-programmer-programming-gui' },
  { name: 'TI UniFlash', vendor: 'Texas Instruments', logo: '/assets/sw-logos/ti.png', mcus: 'TMS320F280xx C2000', url: 'https://www.ti.com/tool/UNIFLASH' },
  { name: 'STM32CubeProgrammer', vendor: 'STMicroelectronics', logo: '/assets/sw-logos/st.png', mcus: 'STM32F / STM32G', url: 'https://www.st.com/en/development-tools/stm32cubeprog.html' },
  { name: 'Infineon MemTool / iMOTION', vendor: 'Infineon Technologies', logo: '/assets/sw-logos/infineon.png', mcus: 'IMC300A / XMC', url: 'https://www.infineon.com/cms/en/tools/' },
  { name: 'XGecu T48 / TL866II Plus', vendor: 'XGecu Official', logo: '/assets/sw-logos/xgecu.png', mcus: '24Cxx / 25Qxx / 93Cxx', url: 'http://www.xgecu.com/EN/download.html' },
  { name: 'CH341A / AsProgrammer', vendor: 'Open Source', logo: '/assets/sw-logos/github.png', mcus: '24C02–24C64 EEPROM', url: 'https://github.com/nofeletru/UsbAsp-flash/releases' },
];

const PROGRAMMERS = [
  { name: 'Renesas E2 Lite', chips: 'RL78, RX23T, RX62T, RX66T', img: '/assets/hw-images/e2lite.jpg' },
  { name: 'SEGGER J-Link Plus', chips: 'ARM Cortex-M, RX, STM32', img: '/assets/hw-images/jlink.jpg' },
  { name: 'TI XDS100v2 DSP', chips: 'TMS320F28023, F28035, F280025', img: '/assets/hw-images/xds100v2.jpg' },
  { name: 'CH341A USB Programmer', chips: '24Cxx & 25Qxx 8-Pin SOIC', img: '/assets/hw-images/ch341a.jpg' },
  { name: 'XGecu T48 Universal', chips: 'EEPROM, SPI NOR & TSOP', img: '/assets/hw-images/xgecu.jpg' },
];

export default function SoftwarePage() {
  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container">
          <h1>Flashing Software &amp; <span className="el-hero-accent">Programmers</span></h1>
          <p>Official vendor utilities and hardware programmers for writing MCU &amp; EEPROM files.</p>
        </div>
      </div>

      <div className="el-container">
        <div className="el-page-split">
          <div className="el-page-main-col">
            <div className="el-steps-grid" style={{ marginBottom: 40 }}>
          <div className="el-step-card">
            <div className="el-sw-step-head">
              <span className="el-step-badge">1</span>
              <h3>Download Software</h3>
            </div>
            <p>Install the official utility matching your MCU or EEPROM chip.</p>
          </div>
          <div className="el-step-card">
            <div className="el-sw-step-head">
              <span className="el-step-badge">2</span>
              <h3>Select Hardware</h3>
            </div>
            <p>Connect E2 Lite, XDS100v2, J-Link, CH341A, or XGecu T48.</p>
          </div>
          <div className="el-step-card">
            <div className="el-sw-step-head">
              <span className="el-step-badge">3</span>
              <h3>Flash Firmware</h3>
            </div>
            <p>Backup your original IC first, then load &amp; verify our archive file.</p>
          </div>
        </div>

        <div className="el-software-grid">
          {SOFTWARE_LIST.map((sw) => (
            <div key={sw.name} className="el-sw-card">
              <div className="el-sw-top">
                <div className="el-sw-icon">
                  <img src={sw.logo} alt={sw.vendor} className="el-sw-logo-img" />
                </div>
                <div>
                  <h3>{sw.name}</h3>
                  <span className="el-sw-sub">{sw.vendor}</span>
                </div>
              </div>
              <div className="el-sw-footer">
                <span className="el-sw-tag">{sw.mcus}</span>
                <a href={sw.url} target="_blank" rel="noopener noreferrer" className="el-btn el-btn-dark el-btn-sm">
                  <span>Download</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                </a>
              </div>
            </div>
          ))}
        </div>

        <section className="el-hw-section">
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 18 }}>Supported Programmer Hardware</h2>
          <div className="el-hw-grid">
            {PROGRAMMERS.map((hw) => (
              <div key={hw.name} className="el-hw-card">
                <div className="el-hw-thumb">
                  <img src={hw.img} alt={hw.name} className="el-hw-photo" />
                </div>
                <div className="el-hw-body">
                  <h4>{hw.name}</h4>
                  <p className="el-hw-chips">{hw.chips}</p>
                </div>
              </div>
            ))}
          </div>
            </section>
          </div>
          <PageSidebar />
        </div>
      </div>
    </main>
  );
}
