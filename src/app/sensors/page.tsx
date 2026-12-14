import fs from 'fs';
import path from 'path';
import React from 'react';
import type { Metadata } from 'next';
import SensorCatalogClient, { type SensorModelRecord } from '@/components/SensorCatalogClient';

export const metadata: Metadata = {
  title: 'Inverter AC Sensor Values (Brand-Wise @25°C NTC Reference) — Expert Lab',
  description: 'Brand-wise Inverter AC PCB NTC sensor resistance values at 25°C and connector wire color codes.',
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
          <p>Select an AC brand to view its available sensor types, wire colors, and verified @25°C resistance values.</p>
        </div>
      </div>

      <div className="el-container" style={{ paddingBottom: 64 }}>
        <SensorCatalogClient items={items} />
      </div>
    </main>
  );
}
