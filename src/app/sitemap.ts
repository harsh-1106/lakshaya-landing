import type { MetadataRoute } from 'next';
import { ALL_PATHS } from '../site/paths';

export const dynamic = 'force-static';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5173').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  return ALL_PATHS.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: p === '/' ? 'weekly' : 'monthly', priority: p === '/' ? 1 : 0.6 }));
}
