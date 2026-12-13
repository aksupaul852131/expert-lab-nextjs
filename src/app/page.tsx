import React, { Suspense } from 'react';
import { getPublicCatalogItemsAsync } from '@/lib/catalog';
import CatalogExplorer from '@/components/CatalogExplorer';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const catalog = await getPublicCatalogItemsAsync();
  return (
    <Suspense fallback={<div className="el-container" style={{ padding: '48px 20px' }}>Loading catalog...</div>}>
      <CatalogExplorer catalog={catalog} />
    </Suspense>
  );
}
