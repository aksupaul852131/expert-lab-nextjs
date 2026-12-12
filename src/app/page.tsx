import React, { Suspense } from 'react';
import { getCatalogItems } from '@/lib/catalog';
import CatalogExplorer from '@/components/CatalogExplorer';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const catalog = getCatalogItems();
  return (
    <Suspense fallback={<div className="el-container" style={{ padding: '48px 20px' }}>Loading catalog...</div>}>
      <CatalogExplorer catalog={catalog} />
    </Suspense>
  );
}
