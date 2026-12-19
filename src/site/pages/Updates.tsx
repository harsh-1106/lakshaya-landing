import { useState, type ReactElement } from 'react';
import { PAGE_META } from '../data/pageMeta';
import { FileText, Megaphone, Search, Trophy, Utensils } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { DocCard, EmptyState, FeaturePhotos } from '../components/ui';
import { LEAVING_CERTIFICATES, QUICK_LINKS } from '../data/content';
import { PAGE_IMAGES } from '../data/generated';
import { RESULTS_URL } from '../portal';
import { Careers, PostList } from '../components/CmsBlocks';

function ActivitySchedule() {
  return (
    <div className="split" style={{ alignItems: 'start' }}>
      <div data-reveal>
        <FeaturePhotos images={PAGE_IMAGES.activitySchedule} title="Activity Schedule 2016-2017" />
      </div>
      <div className="stack" data-reveal style={{ ['--d' as string]: '120ms' }}>
        <blockquote className="quote">
          “Our achievements speak for themselves. What we have to keep track of are our failures, discouragements and doubts. We tend to forget the past
          difficulties, the many false starts, and the painful groping. We see our past achievements as the end results of…”
          <cite>— Eric Hoffer</cite>
        </blockquote>
        <PostList type="activity_schedule" icon={FileText} emptyTitle="No schedule published yet" empty="The current activity schedule will appear here once it is released." />
      </div>
    </div>
  );
}

const empty = (icon: typeof FileText, title: string, text: ReactElement | string) => () => (
  <EmptyState icon={icon} title={title}>
    {text}
  </EmptyState>
);

// Circulars and food menus are posts managed in the admin console; careers come from the jobs module.
const Circulars = () => <PostList type="circular" icon={Megaphone} emptyTitle="No circulars right now" empty="New circulars from the school will be listed here." />;
const Results = empty(
  Trophy,
  'No results published here yet',
  <>
    Students can also check results in the <a href={RESULTS_URL} style={{ color: 'var(--royal)', fontWeight: 600 }}>Result Portal</a>.
  </>,
);
const FoodMenu = () => <PostList type="food_menu" icon={Utensils} emptyTitle="No food menu published yet" empty="The weekly food menu will appear here once it is released." />;

function LeavingCertificate() {
  const [by, setBy] = useState<'Name' | 'Standard'>('Name');
  const [q, setQ] = useState('');
  const n = q.trim().toLowerCase();
  const list = LEAVING_CERTIFICATES.filter((c) => !n || (by === 'Name' ? c.name : c.standard).toLowerCase().includes(n));
  return (
    <div>
      <div className="card navy cms-cta" style={{ marginBottom: 32 }}>
        <div>
          <h3>Need a leaving certificate?</h3>
          <p style={{ marginTop: 8 }}>Parents can request it online and download it once the school has issued it. Log in with the admission number.</p>
        </div>
        <a href={RESULTS_URL} className="btn gold">
          Request online
        </a>
      </div>
      <div className="toolbar">
        <div className="seg" role="group" aria-label="Search by">
          {(['Name', 'Standard'] as const).map((b) => (
            <button key={b} type="button" className={by === b ? 'on' : undefined} aria-pressed={by === b} onClick={() => setBy(b)}>
              {b}
            </button>
          ))}
        </div>
        <div className="search">
          <Search aria-hidden="true" />
          <label htmlFor="lc-q" className="visually-hidden">
            Search by {by.toLowerCase()}
          </label>
          <input id="lc-q" className="input" type="search" placeholder={`Search by ${by.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      {list.length ? (
        <div className="docs">
          {list.map((c) => (
            <DocCard key={c.href} title={c.name} meta={c.standard} href={c.href} />
          ))}
        </div>
      ) : (
        <EmptyState icon={FileText} title="No record found" />
      )}
    </div>
  );
}

const PAGES: Record<string, { title: string; lead: string; body: () => ReactElement }> = {
  '/updates/activity-schedule': { ...PAGE_META['/updates/activity-schedule'], body: ActivitySchedule },
  '/updates/circulars': { ...PAGE_META['/updates/circulars'], body: Circulars },
  '/updates/careers': { ...PAGE_META['/updates/careers'], body: Careers },
  '/updates/results': { ...PAGE_META['/updates/results'], body: Results },
  '/updates/food-menu': { ...PAGE_META['/updates/food-menu'], body: FoodMenu },
  '/updates/leaving-certificate': { ...PAGE_META['/updates/leaving-certificate'], body: LeavingCertificate },
};

export const UPDATE_PATHS = Object.keys(PAGES);

export function UpdatesPage({ path }: { path: string }) {
  const page = PAGES[path];
  const Body = page.body;
  return (
    <PageShell group="Quick Links" title={page.title} lead={page.lead} siblings={QUICK_LINKS} path={path}>
      <Body />
    </PageShell>
  );
}
