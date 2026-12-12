import type { MetadataRoute } from 'next';
import { getCatalogItems } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://expertlab.shop';
  const staticRoutes = ['', '/software', '/upload', '/how-it-works', '/terms', '/privacy-policy', '/refund-policy', '/dmca'];
  const items = getCatalogItems();

  return [
    ...staticRoutes.map((r) => ({ url: `${base}${r || '/'}`, lastModified: new Date() })),
    ...items.map((it) => ({ url: `${base}${it.url}`, lastModified: new Date() })),
  ];
}
