import { useEffect, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from '../router';
import type { NavItem } from '../data/content';
import { full } from './media';
import { CtaBand } from './ui';
import { useHeroTint } from './heroTint';

export interface PageMeta {
  group: string;
  title: string;
  /** Optional display headline; defaults to the title (which is still used for breadcrumbs and the tab title). */
  heading?: ReactNode;
  lead?: ReactNode;
  /** Sibling pages shown as tabs and used for previous/next links. */
  siblings?: NavItem[];
  path: string;
  heroImage?: string;
  /** Hide the admissions call-to-action band (e.g. on the admissions pages themselves). */
  noCta?: boolean;
  /** Full-width content placed after the main section (e.g. a showcase slider). */
  after?: ReactNode;
  children: ReactNode;
}

/** Banner photo per section, used when a page does not set its own. */
const GROUP_PHOTOS: Record<string, string> = {
  Lakshaya: '/images/school_hero_students.jpg',
  Curriculum: '/images/science_quiz.jpg',
  'Our People': '/images/art_exhibition.jpg',
  Facility: '/images/shilaj_farm.jpg',
  Policies: '/images/school_hero_students.jpg',
  Admissions: '/images/school_hero_students.jpg',
  'School Life': '/images/pajama_celebration.jpg',
  Gallery: '/images/pajama_celebration.jpg',
  'Quick Links': '/images/skating_championship.jpg',
  'Focus On': '/images/karate_championship.jpg',
  Alumni: '/images/school_hero_students.jpg',
  Contact: '/images/school_hero_students.jpg',
};

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title === 'Home' ? 'Lakshaya International School, Ahmedabad' : `${title} | Lakshaya International School`;
  }, [title]);
}

export function PageShell({ group, title, heading, lead, siblings, path, heroImage, noCta, after, children }: PageMeta) {
  usePageTitle(title);
  const internal = siblings?.filter((s) => s.to.startsWith('/')) ?? [];
  const at = internal.findIndex((s) => s.to === path);
  const prev = at > 0 ? internal[at - 1] : null;
  const next = at >= 0 && at < internal.length - 1 ? internal[at + 1] : null;
  const photo = heroImage ? full(heroImage) : GROUP_PHOTOS[group] ?? '/images/school_hero_students.jpg';
  useHeroTint(photo);

  return (
    <>
      <header className="page-hero px-hero">
        <div className="px-hero-media" data-parallax="-0.2" aria-hidden="true">
          <img src={photo} alt="" loading="eager" fetchPriority="high" />
        </div>
        <div className="px-hero-shade" aria-hidden="true" />
        <span className="px-hero-word" aria-hidden="true">
          {group}
        </span>
        <div className="wrap px-hero-inner">
          <nav className="crumbs px-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight aria-hidden="true" />
            <span>{group}</span>
            {group !== title && (
              <>
                <ChevronRight aria-hidden="true" />
                <span aria-current="page">{title}</span>
              </>
            )}
          </nav>
          <span className="px-eyebrow">{group}</span>
          <h1 className="px-title">
            <span>{heading ?? title}</span>
          </h1>
          {lead && <p className="lead px-lead">{lead}</p>}
        </div>
      </header>

      {internal.length > 1 && (
        <nav className="subnav px-subnav" aria-label={`${group} pages`}>
          <div className="wrap">
            {internal.map((s) => (
              <Link key={s.to} to={s.to} className={s.to === path ? 'active' : undefined} aria-current={s.to === path ? 'page' : undefined}>
                {s.label}
              </Link>
            ))}
          </div>
        </nav>
      )}

      <div className="section px-body">
        <div className="wrap">{children}</div>
      </div>

      {after}

      {(prev || next) && (
        <div className="wrap px-pager-wrap">
          <nav className="pager px-pager" aria-label="Previous and next page">
            {prev ? (
              <Link to={prev.to}>
                <small>
                  <ArrowLeft /> Previous
                </small>
                <strong>{prev.label}</strong>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to={next.to} className="next">
                <small>
                  Next <ArrowRight />
                </small>
                <strong>{next.label}</strong>
              </Link>
            )}
          </nav>
        </div>
      )}

      {!noCta && <CtaBand />}
    </>
  );
}
