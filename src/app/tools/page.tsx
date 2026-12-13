import React from 'react';
import type { Metadata } from 'next';
import PcbToolsWorkbench from '@/components/PcbToolsWorkbench';

export const metadata: Metadata = {
  title: 'PCB Repair Technician Tools — Expert Lab',
  description: 'Interactive visual tools for PCB repair technicians: Resistor Color Code Calculator, SMD Decoder, Inverter PCB Voltage Map, and Voltage Divider.',
};

export default function ToolsPage() {
  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container">
          <h1>PCB Technician <span className="el-hero-accent">Tools</span></h1>
          <p>Visual bench utilities for inverter AC &amp; appliance board diagnostics — interactive resistor bands, SMD decoder, and voltage maps.</p>
        </div>
      </div>

      <div className="el-container" style={{ paddingBottom: 64 }}>
        <PcbToolsWorkbench />
      </div>
    </main>
  );
}
