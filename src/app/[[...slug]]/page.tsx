import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteApp } from '../../site/SiteApp';
import { ALL_PATHS, SITE_PAGES, pageTitle } from '../../site/paths';
import type { SitePage } from '../../services/contentApi';

// The built-in pages are generated at build time. Any other one-word address may be a page the
// school made in the admin console, so the backend is asked; if it has none, not-found.tsx shows.
export const dynamicParams = true;

const API = (process.env.BACKEND_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');

export function generateStaticParams() {
  return ALL_PATHS.map((p) => ({ slug: p === '/' ? [] : p.slice(1).split('/') }));
}

type Props = { params: Promise<{ slug?: string[] }> };

const toPath = (slug?: string[]) => (slug?.length ? `/${slug.join('/')}` : '/');

/** A published page from the admin console, refreshed at most once a minute. */
async function cmsPage(path: string): Promise<SitePage | null> {
  if (SITE_PAGES[path] || !/^\/[a-z0-9]+(-[a-z0-9]+)*$/.test(path)) return null;
  const res = await fetch(`${API}/api/v1/public/pages${path}`, { next: { revalidate: 60 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The page service answered ${res.status}`);
  return (await res.json()).data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = toPath((await params).slug);
  const cms = await cmsPage(path);
  if (cms) {
    return {
      title: `${cms.seo?.metaTitle || cms.title} | Lakshaya International School`,
      description: cms.seo?.metaDescription,
      alternates: { canonical: path },
    };
  }
  return {
    title: pageTitle(path),
    description: SITE_PAGES[path]?.description,
    alternates: { canonical: path },
  };
}

export default async function Page({ params }: Props) {
  const path = toPath((await params).slug);
  const cms = await cmsPage(path);
  if (!cms && !SITE_PAGES[path]) notFound();
  // SiteApp reads the path itself (usePathname) and renders the matching page.
  return <SiteApp cmsPage={cms} />;
}
