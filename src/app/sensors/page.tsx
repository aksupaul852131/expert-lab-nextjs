import fs from 'fs';
import path from 'path';
import React from 'react';
import type { Metadata } from 'next';
import SensorCatalogClient, { type SensorModelRecord } from '@/components/SensorCatalogClient';

export const metadata: Metadata = {
  title: 'Inverter AC Sensor Values (Model-Wise NTC Reference) — Expert Lab',
  description: 'Model-wise Inverter AC PCB NTC sensor resistance values at 15°C and 25°C, connector wire colors, and pull-up/pull-down biasing resistor values.',
};

function loadSensors(): SensorModelRecord[] {
  const file = path.join(process.cwd(), 'data', 'sensors.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf-8')) as SensorModelRecord[];
}

export default function SensorsPage() {
  const items = loadSensors();

  return (
    <main className="el-page-main">
      <div className="el-page-header">
        <div className="el-container">
          <h1>Inverter AC <span className="el-hero-accent">Sensor Values</span></h1>
          <p>Model-wise NTC resistance (@15°C &amp; @25°C), wire color codes, and PCB pull-up/pull-down biasing resistors.</p>
        </div>
      </div>

      <div className="el-container" style={{ paddingBottom: 64 }}>
        <SensorCatalogClient items={items} />
      </div>
    </main>
  );
}
