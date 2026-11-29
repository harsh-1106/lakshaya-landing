'use client';

import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type AnchorHTMLAttributes } from 'react';

// Same API the site used under Vite (usePath / navigate / Link), now backed by the Next.js
// App Router so every page is pre-rendered on the server and navigations are client-side.

function normalise(path: string) {
  const p = path.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

/** Current path, e.g. "/about/welcome". Works during server rendering too. */
export function usePath() {
  return normalise(usePathname() || '/');
}

type Router = ReturnType<typeof useRouter>;
let router: Router | null = null;

/** Mount once (in SiteApp) so plain functions like `navigate()` can reach Next's router. */
export function RouterBridge() {
  const r = useRouter();
  useEffect(() => {
    router = r;
    return () => {
      if (router === r) router = null;
    };
  }, [r]);
  return null;
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (!router) {
    window.location.assign(to);
    return;
  }
  if (opts.replace) router.replace(to);
  else router.push(to);
  const hash = to.includes('#') ? to.slice(to.indexOf('#') + 1) : '';
  if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }));
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

export function Link({ to, children, ...rest }: LinkProps) {
  const external = /^(https?:|mailto:|tel:|#)/.test(to) || /\.(pdf)$/i.test(to);
  if (external) {
    const extra = /^https?:/.test(to) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return (
      <a href={to} {...extra} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <NextLink href={to} {...rest}>
      {children}
    </NextLink>
  );
}

/** Old ASP.NET page names (lower-cased) → new routes. */
const LEGACY: Record<string, string> = {
  'default.aspx': '/',
  'about.aspx': '/about',
  'trustees.aspx': '/about/welcome',
  'infrastructure.aspx': '/about/motto',
  'clasrooms.aspx': '/about/beliefs',
  'library.aspx': '/about/meaning',
  'computerlab.aspx': '/about/logo',
  'sciencelab.aspx': '/about/founder',
  'generalpolicy.aspx': '/policies/general',
  'transportrule.aspx': '/policies/transport',
  'disciplinepolicy.aspx': '/policies/discipline',
  'houseandclubdetails.aspx': '/policies/houses-and-clubs',
  'codeofconduct.aspx': '/policies/code-of-conduct',
  'uniformdetails.aspx': '/policies/uniform',
  'innovation.aspx': '/curriculum/objectives',
  'kidssky.aspx': '/curriculum/researched-curriculum',
  'teachingpattern.aspx': '/curriculum/areas-of-development',
  'evaluationsystem.aspx': '/curriculum/learning-beyond-lessons',
  'co-curricular.aspx': '/people/advisory',
  'indoor.aspx': '/people/faculty',
  'eligibility.aspx': '/people/parent-teacher-interactions',
  'onlineenquiry.aspx': '/people/parent-events',
  'feestructure.aspx': '/people/parent-workshops',
  'neptune.aspx': '/people/parent-portal',
  'jupiter.aspx': '/facility/environment',
  'mathsquare.aspx': '/facility/counselling',
  'sciencecircle.aspx': '/facility/amenities',
  'canteen.aspx': '/admissions',
  'achievements.aspx': '/achievements',
  'albumgallery.aspx': '/gallery',
  'mandatorypublicdisclosure.aspx': '/mandatory-public-disclosure',
  'contact.aspx': '/contact',
  'viewachievement.aspx': '/updates/activity-schedule',
  'viewrules.aspx': '/updates/circulars',
  'viewcareers.aspx': '/updates/careers',
  'viewresults.aspx': '/updates/results',
  'viewfoodmenu.aspx': '/updates/food-menu',
  'leavingcertificate.aspx': '/updates/leaving-certificate',
  'assembly.aspx': '/focus/earthquake-resistant-campus',
  'weeklyperformance.aspx': '/focus/curriculum-focus',
  'festivals.aspx': '/focus/beyond-text-book',
  'spandan.aspx': '/focus/developmental-pentagon',
  'urhonour.aspx': '/focus/field-trips',
  'permanentprojects.aspx': '/focus/festivals',
  'toursexcursion.aspx': '/focus/art-exhibition',
  'socialconcern.aspx': '/focus/sports-activities',
};

/** Returns the new path for a legacy URL, or null when the path is not a legacy one. */
export function legacyRedirect(pathname: string, search: string): string | null {
  const last = pathname.split('/').pop()?.toLowerCase() ?? '';
  if (last === 'photogallery.aspx') {
    const id = new URLSearchParams(search).get('AlbumID');
    return id ? `/gallery/${id}` : '/gallery';
  }
  if (pathname.toLowerCase().includes('/admission/index.php/inquiryform')) return '/admissions/inquiry';
  return LEGACY[last] ?? null;
}
