'use client';

import { Fragment, useEffect, useLayoutEffect, useMemo, useState, type ReactElement } from 'react';
import './site.css';
import './components-enhanced.css';
import './premium.css';
import './home.css';
import './pages.css';
import './header.css';
import './brand.css';
import './responsive.css';
import { RouterBridge, legacyRedirect, navigate, usePath } from './router';
import { configureBackend } from '../services/api';
import type { SitePage } from '../services/contentApi';
import { useSiteInfo } from './siteInfo';

// Optional direct API URL (e.g. https://api.school.in/api/v1); by default /api is proxied (next.config.ts).
configureBackend(process.env.NEXT_PUBLIC_API_URL);
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FastFacts } from './components/FastFacts';
import { VideoDialog } from './components/Overlay';
import { SiteUiContext } from './components/ui';
import { QuickInquiryModal } from './components/QuickInquiryModal';
import { QuickFloatingDock } from './components/QuickFloatingDock';
import { ScrollProgress } from './components/ScrollProgress';
import { PageCurtain, useParallax } from './components/Fx';
import { HomePage } from './pages/Home';
import { ABOUT_PATHS, AboutPage } from './pages/About';
import { CURRICULUM_PATHS, CurriculumPage } from './pages/Curriculum';
import { PEOPLE_PATHS, PeoplePage } from './pages/People';
import { FACILITY_PATHS, FacilityPage } from './pages/Facility';
import { POLICY_PATHS, PolicyPage } from './pages/Policies';
import { AdmissionsPage } from './pages/Admissions';
import { InquiryPage } from './pages/Inquiry';
import { AchievementsPage } from './pages/Achievements';
import { AlbumPage, GalleryPage, albumExists } from './pages/Gallery';
import { DisclosurePage } from './pages/Disclosure';
import { ContactPage } from './pages/Contact';
import { VisitPage } from './pages/Visit';
import { SchoolLifePage } from './pages/SchoolLife';
import { UPDATE_PATHS, UpdatesPage } from './pages/Updates';
import { FOCUS_PATHS, FocusPage } from './pages/Focus';
import { NotFoundPage } from './pages/NotFound';
import { ALUMNI_PATHS, AlumniPage } from './pages/Alumni';
import { CmsPage } from './pages/CmsPage';

function route(path: string): ReactElement {
  if (path === '/') return <HomePage />;
  if (ABOUT_PATHS.includes(path)) return <AboutPage path={path} />;
  if (CURRICULUM_PATHS.includes(path)) return <CurriculumPage path={path} />;
  if (PEOPLE_PATHS.includes(path)) return <PeoplePage path={path} />;
  if (FACILITY_PATHS.includes(path)) return <FacilityPage path={path} />;
  if (POLICY_PATHS.includes(path)) return <PolicyPage path={path} />;
  if (UPDATE_PATHS.includes(path)) return <UpdatesPage path={path} />;
  if (FOCUS_PATHS.includes(path)) return <FocusPage path={path} />;
  if (ALUMNI_PATHS.includes(path)) return <AlumniPage path={path} />;
  switch (path) {
    case '/admissions':
      return <AdmissionsPage />;
    case '/admissions/inquiry':
      return <InquiryPage />;
    case '/achievements':
      return <AchievementsPage />;
    case '/gallery':
      return <GalleryPage />;
    case '/mandatory-public-disclosure':
      return <DisclosurePage />;
    case '/contact':
      return <ContactPage />;
    case '/admissions/visit':
      return <VisitPage />;
    case '/school-life':
      return <SchoolLifePage />;
  }
  const album = path.match(/^\/gallery\/(\d+)$/);
  if (album && albumExists(Number(album[1]))) return <AlbumPage id={Number(album[1])} />;
  return <NotFoundPage />;
}

/** Fades sections in smoothly as they enter the viewport; lightweight and never leaves sections stuck invisible. */
function useReveal(key: string) {
  useEffect(() => {
    const selector = '.lis [data-reveal]:not(.in)';
    const revealAll = () => document.querySelectorAll<HTMLElement>(selector).forEach((el) => el.classList.add('in'));

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealAll();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '60px 0px 40px 0px', threshold: 0.01 },
    );

    const observePending = () => {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 60) {
          el.classList.add('in');
        } else {
          io.observe(el);
        }
      });
    };

    observePending();

    let rafId = 0;
    const mo = new MutationObserver((mutations) => {
      let hasAddedNodes = false;
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          hasAddedNodes = true;
          break;
        }
      }
      if (!hasAddedNodes || rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        observePending();
      });
    });

    mo.observe(document.querySelector('.lis main') ?? document.body, { childList: true, subtree: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      mo.disconnect();
    };
  }, [key]);
}



/** cmsPage: a page the school built in the admin console, loaded by the server for this address. */
export function SiteApp({ cmsPage }: { cmsPage?: SitePage | null }) {
  const path = usePath();
  useSiteInfo();
  const [facts, setFacts] = useState(false);
  const [video, setVideo] = useState(false);
  const [inquiryModal, setInquiryModal] = useState<{ open: boolean; grade?: string }>({ open: false });

  const ui = useMemo(
    () => ({
      openFacts: () => setFacts(true),
      openVideo: () => setVideo(true),
      openQuickEnquiry: (grade?: string) => setInquiryModal({ open: true, grade }),
    }),
    [],
  );

  // Old lakshayaschool.com URLs (e.g. /About.aspx) land on their new pages.
  useLayoutEffect(() => {
    const to = legacyRedirect(window.location.pathname, window.location.search);
    if (to) navigate(to, { replace: true });
  }, [path]);

  useReveal(path);
  useParallax(path);

  return (
    <SiteUiContext.Provider value={ui}>
      <RouterBridge />
      <div className="lis">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <ScrollProgress />
        <Header />
        <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
          <Fragment key={path}>{cmsPage ? <CmsPage page={cmsPage} /> : route(path)}</Fragment>
        </main>
        <Footer />
        <QuickFloatingDock />
        <PageCurtain path={path} />
        <FastFacts open={facts} onClose={() => setFacts(false)} />
        <VideoDialog open={video} onClose={() => setVideo(false)} />
        <QuickInquiryModal
          open={inquiryModal.open}
          defaultGrade={inquiryModal.grade}
          onClose={() => setInquiryModal({ open: false })}
        />
      </div>
    </SiteUiContext.Provider>
  );
}
