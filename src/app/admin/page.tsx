import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { getPublicCatalogItemsAsync } from '@/lib/catalog';
import AdminDashboard from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const admin = await getAdminSession();
  if (!admin) {
    redirect('/admin/login');
  }
  const catalog = await getPublicCatalogItemsAsync();
  return <AdminDashboard initialCatalog={catalog} adminEmail={admin.email} />;
}
