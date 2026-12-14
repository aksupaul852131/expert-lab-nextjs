import type { MetadataRoute } from 'next';
import { getCatalogItems } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://expertlab.shop').replace(/\/+$/, '');
  const primaryRoutes = ['', '/tools', '/sensors', '/software', '/upload', '/how-it-works'];
  const legalRoutes = ['/terms', '/privacy-policy', '/refund-policy', '/dmca'];
  const items = getCatalogItems();
  const now = new Date();

  return [
    ...primaryRoutes.map((r) => ({
      url: `${base}${r || '/'}`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: r === '' ? 1.0 : r === '/tools' || r === '/sensors' ? 0.9 : 0.8,
    })),
    ...legalRoutes.map((r) => ({
      url: `${base}${r}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
    ...items.map((it) => ({
      url: `${base}${it.url}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
  ];
}
