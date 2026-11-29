import type { Metadata } from 'next';
import { SiteApp } from '../../site/SiteApp';
import { ALL_PATHS, SITE_PAGES, pageTitle } from '../../site/paths';

// Every page is generated at build time; unknown URLs go to not-found.tsx.
export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_PATHS.map((p) => ({ slug: p === '/' ? [] : p.slice(1).split('/') }));
}

type Props = { params: Promise<{ slug?: string[] }> };

const toPath = (slug?: string[]) => (slug?.length ? `/${slug.join('/')}` : '/');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = toPath((await params).slug);
  const page = SITE_PAGES[path];
  return {
    title: pageTitle(path),
    description: page?.description,
    alternates: { canonical: path },
  };
}

export default function Page() {
  // SiteApp reads the path itself (usePathname) and renders the matching page.
  return <SiteApp />;
}
