import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, FileText, Megaphone, Trophy } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { EmptyState } from '../components/ui';
import { NEWS } from '../data/content';
import { siteApi, type CalEvent, type EventCategory, type Post, type PostType } from '../../services/contentApi';
import { PostCard } from '../components/CmsBlocks';

// School life: an interactive calendar and a news / achievements / circulars feed, all managed
// by staff in the admin console (lakshya-backend CMS).

export const CATEGORY: Record<EventCategory, { label: string; color: string }> = {
  event: { label: 'Events', color: '#1e4fa1' },
  holiday: { label: 'Holidays', color: '#c9a227' },
  exam: { label: 'Exams', color: '#d7271e' },
  ptm: { label: 'Parent meetings', color: '#15803d' },
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

/** Every calendar day an event touches (multi-day holidays span several cells). */
function daysOf(e: CalEvent) {
  const out: string[] = [];
  const start = new Date(e.startAt);
  const end = new Date(e.endAt);
  for (let d = new Date(start.getFullYear(), start.getMonth(), start.getDate()); d <= end && out.length < 62; d.setDate(d.getDate() + 1)) out.push(dayKey(d));
  return out;
}

export function LiveCalendar({ compact }: { compact?: boolean }) {
  const [month, setMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [events, setEvents] = useState<CalEvent[] | null>(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<EventCategory | ''>('');
  const [picked, setPicked] = useState<string>(() => dayKey(new Date()));

  useEffect(() => {
    setEvents(null);
    setError(false);
    const from = new Date(month.getFullYear(), month.getMonth(), 1);
    const to = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    siteApi
      .events(from, to)
      .then(setEvents)
      .catch(() => {
        setError(true);
        setEvents([]);
      });
  }, [month]);

  const visible = useMemo(() => (events ?? []).filter((e) => !filter || e.category === filter), [events, filter]);
  const byDay = useMemo(() => {
    const m = new Map<string, CalEvent[]>();
    for (const e of visible) for (const k of daysOf(e)) m.set(k, [...(m.get(k) ?? []), e]);
    return m;
  }, [visible]);

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [month]);

  const today = dayKey(new Date());
  const pickedEvents = byDay.get(picked) ?? [];
  const upcoming = visible.filter((e) => new Date(e.endAt).getTime() >= Date.now()).sort((a, b) => a.startAt.localeCompare(b.startAt));
  const shift = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <div className={`live-cal${compact ? ' compact' : ''}`}>
      <div className="live-cal-head">
        <button type="button" className="live-cal-nav" onClick={() => shift(-1)} aria-label="Previous month">
          <ChevronLeft />
        </button>
        <h3 aria-live="polite">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h3>
        <button type="button" className="live-cal-nav" onClick={() => shift(1)} aria-label="Next month">
          <ChevronRight />
        </button>
      </div>

      <div className="live-cal-legend" role="group" aria-label="Show">
        <button type="button" className={!filter ? 'on' : ''} onClick={() => setFilter('')}>
          All
        </button>
        {(Object.keys(CATEGORY) as EventCategory[]).map((c) => (
          <button key={c} type="button" className={filter === c ? 'on' : ''} onClick={() => setFilter(filter === c ? '' : c)} style={{ ['--cat' as string]: CATEGORY[c].color }}>
            <i /> {CATEGORY[c].label}
          </button>
        ))}
      </div>

      <div className="live-cal-grid" role="grid" aria-busy={events === null}>
        {WEEKDAYS.map((d) => (
          <span key={d} className="live-cal-wd" role="columnheader">
            {compact ? d[0] : d}
          </span>
        ))}
        {cells.map((d) => {
          const k = dayKey(d);
          const evs = byDay.get(k) ?? [];
          const out = d.getMonth() !== month.getMonth();
          return (
            <button
              key={k}
              type="button"
              role="gridcell"
              aria-selected={picked === k}
              aria-label={`${d.toDateString()}${evs.length ? `, ${evs.length} event${evs.length > 1 ? 's' : ''}` : ''}`}
              className={`live-cal-cell${out ? ' out' : ''}${k === today ? ' today' : ''}${picked === k ? ' on' : ''}${evs.length ? ' has' : ''}`}
              onClick={() => setPicked(k)}
            >
              <span className="n">{d.getDate()}</span>
              {!compact && evs.slice(0, 2).map((e) => (
                <span key={e.id} className="live-cal-chip" style={{ ['--cat' as string]: CATEGORY[e.category].color }}>
                  {e.title}
                </span>
              ))}
              {(compact || evs.length > 2) && evs.length > 0 && (
                <span className="live-cal-dots">
                  {evs.slice(0, 4).map((e) => (
                    <i key={e.id} style={{ background: CATEGORY[e.category].color }} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="live-cal-day" aria-live="polite">
        <h4>{new Date(`${picked}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</h4>
        {pickedEvents.length ? (
          <ul>
            {pickedEvents.map((e) => (
              <li key={e.id} style={{ ['--cat' as string]: CATEGORY[e.category].color }}>
                <strong>{e.title}</strong>
                <span>
                  {CATEGORY[e.category].label.replace(/s$/, '')}
                  {e.allDay ? ' · all day' : ` · ${fmtTime(e.startAt)}`}
                  {e.location ? ` · ${e.location}` : ''}
                </span>
                {e.description && !compact && <p>{e.description}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">{events === null ? 'Loading…' : error ? 'The calendar could not be loaded.' : 'Nothing scheduled.'}</p>
        )}
      </div>

      {!compact && upcoming.length > 0 && (
        <div className="live-cal-upcoming">
          <h4>Coming up this month</h4>
          <ul>
            {upcoming.slice(0, 6).map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => setPicked(dayKey(new Date(e.startAt)))} style={{ ['--cat' as string]: CATEGORY[e.category].color }}>
                  <i />
                  <span>{fmtDay(e.startAt)}</span>
                  <strong>{e.title}</strong>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const FEEDS: { type: PostType; label: string; icon: typeof Megaphone }[] = [
  { type: 'news', label: 'News', icon: Megaphone },
  { type: 'achievement', label: 'Achievements', icon: Trophy },
  { type: 'circular', label: 'Circulars', icon: FileText },
];

function Feed() {
  const [type, setType] = useState<PostType>('news');
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    setPosts(null);
    siteApi
      .posts({ type, limit: 12 })
      .then((r) => setPosts(r.items))
      .catch(() => setPosts([]));
  }, [type]);

  // Before staff add news in the admin console, show the school's published achievements.
  const fallback = type === 'achievement' && posts?.length === 0;
  const items = fallback
    ? NEWS.map((n, i) => ({ id: `n${i}`, type: 'achievement' as const, slug: '', title: n.title, excerpt: n.detail, publishedAt: n.date, category: n.tag, attachments: [], coverImage: null, link: null }))
    : (posts ?? []);

  return (
    <section>
      <div className="seg" role="tablist" aria-label="Updates" style={{ marginBottom: 20 }}>
        {FEEDS.map((f) => (
          <button key={f.type} type="button" role="tab" aria-selected={type === f.type} className={type === f.type ? 'on' : undefined} onClick={() => setType(f.type)}>
            <f.icon size={15} /> {f.label}
          </button>
        ))}
      </div>
      {posts === null ? (
        <p className="muted">Loading…</p>
      ) : items.length ? (
        <div className="life-feed">
          {items.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Megaphone} title={`No ${FEEDS.find((f) => f.type === type)?.label.toLowerCase()} yet`}>
          New posts from the school will appear here.
        </EmptyState>
      )}
    </section>
  );
}

export function SchoolLifePage() {
  return (
    <PageShell
      group="School Life"
      title="School Life & Calendar"
      path="/school-life"
      heading={
        <>
          What&apos;s happening at <span style={{ color: 'var(--gold)' }}>Lakshaya</span>
        </>
      }
      lead="Holidays, exams, parent meetings and events — plus the latest news, achievements and circulars, updated by the school."
    >
      <div className="stack" style={{ ['--gap' as string]: 'clamp(48px,6vw,80px)' }}>
        <section>
          <div className="section-head">
            <div>
              <span className="eyebrow">
                <CalendarDays size={14} /> School calendar
              </span>
              <h2>Plan your month</h2>
            </div>
          </div>
          <LiveCalendar />
        </section>
        <section>
          <div className="section-head">
            <div>
              <span className="eyebrow">Updates</span>
              <h2>News, achievements & circulars</h2>
            </div>
          </div>
          <Feed />
        </section>
      </div>
    </PageShell>
  );
}
