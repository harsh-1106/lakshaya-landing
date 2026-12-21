import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpenCheck, CalendarCheck, ChevronDown, Compass, MapPin, Pause, PenLine, Phone, Play, Trophy } from 'lucide-react';
import { Link } from '../router';
import { FOCUS, NEWS, PROGRAMS, SCHOOL } from '../data/content';
import { PAGE_IMAGES } from '../data/generated';
import { full, thumb } from '../components/media';
import { useSiteUi } from '../components/ui';
import { usePageTitle } from '../components/PageShell';
import { CountUp } from '../components/CountUp';
import { siteApi } from '../../services/contentApi';
import { useHeroTint } from '../components/heroTint';

const v = (vars: Record<string, string | number>) => vars as CSSProperties;
const tel = () => `tel:${SCHOOL.phones[0].replace(/\s/g, '')}`;
const img = PAGE_IMAGES as Record<string, string[]>;
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Head({ kicker, title, intro, center, light, action }: { kicker: string; title: ReactNode; intro?: ReactNode; center?: boolean; light?: boolean; action?: ReactNode }) {
  return (
    <div className={`hx-head${center ? ' center' : ''}${light ? ' light' : ''}`} data-reveal>
      <div>
        <span className="hx-kicker">{kicker}</span>
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

/** Subtle 3D tilt that follows the pointer (desktop only; off for reduced motion). */
function tilt(e: MouseEvent<HTMLElement>) {
  if (reduced()) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -6}deg`);
  el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
  el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
  el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
}
function untilt(e: MouseEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--rx', '0deg');
  e.currentTarget.style.setProperty('--ry', '0deg');
}

/* =====================================================================
   1. Cinematic hero — crossfading photo slideshow under a transparent header
   ===================================================================== */

const SLIDES = [
  { src: '/images/school_hero_students.jpg', kicker: `Admissions open · ${SCHOOL.admissionsYear}`, line1: 'Where every child', line2: 'is known by name.' },
  { src: '/media/hero/hoops-on-the-lawn.webp', kicker: 'Sport · Play · Grit', line1: 'Room to run,', line2: 'room to grow.' },
  { src: '/images/science_quiz.jpg', kicker: 'Learning by doing', line1: 'Curious minds,', line2: 'confident voices.' },
  { src: '/media/hero/christmas-party.webp', kicker: 'A home away from home', line1: 'Joy is part', line2: 'of every day.' },
];
const SLIDE_MS = 6500;

type Slide = { src: string; kicker: string; line1: string; line2: string; link?: string | null };
type CmsBanner = { title?: string; subtitle?: string; link?: string | null; image?: { url?: string } | null };

/**
 * Homepage content managed in the admin console (Homepage slides, Site settings → numbers).
 * Until something is published there, or when the server cannot be reached, the built-in content shows.
 */
function useHomeCms() {
  const [data, setData] = useState<{ slides: Slide[]; facts: { label: string; value: string }[] } | null>(null);
  useEffect(() => {
    let live = true;
    siteApi
      .home()
      .then((h) => {
        if (!live) return;
        const slides = (h.banners as CmsBanner[])
          .filter((b) => b.image?.url)
          .map((b) => {
            // Split the headline so the second half gets the gold line.
            const words = (b.title ?? '').trim().split(/\s+/).filter(Boolean);
            const cut = Math.ceil(words.length / 2);
            return { src: b.image!.url!, kicker: b.subtitle ?? '', line1: words.slice(0, cut).join(' '), line2: words.slice(cut).join(' '), link: b.link };
          });
        const facts = (h.fastFacts ?? []).filter((f): f is { label: string; value: string } => Boolean(f.label && f.value));
        setData({ slides, facts });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  return data;
}

function Hero({ cms }: { cms: Slide[] | undefined }) {
  const { openVideo } = useSiteUi();
  const slides: Slide[] = cms?.length ? cms : SLIDES;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (paused || hold || reduced()) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % slides.length), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [i, paused, hold, slides.length]);

  const s = slides[Math.min(i, slides.length - 1)];
  const next = slides[(i + 1) % slides.length];
  useHeroTint(s.src);

  // Depth on desktop: layers of the arch stage drift with the pointer (--mx / --my run from -0.5 to 0.5).
  const ref = useRef<HTMLElement>(null);
  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || reduced()) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  return (
    <section ref={ref} onPointerMove={onPointerMove} className={`hx-hero hz-hero${paused || hold ? ' is-paused' : ''}`} aria-roledescription="carousel" aria-label="Welcome to Lakshaya">
      {/* Ambient backdrop: the current photo, blurred into a glow, under light blobs and a dot grid */}
      <div className="hx-hero-media" data-parallax="-0.25" aria-hidden="true">
        {slides.map((x, n) => (
          <img key={x.src} src={x.src} alt="" className={n === i ? 'on' : ''} fetchPriority={n === 0 ? 'high' : 'low'} loading={n === 0 ? 'eager' : 'lazy'} />
        ))}
      </div>
      <div className="hz-veil" aria-hidden="true" />
      <div className="hz-aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="hz-grid-dots" aria-hidden="true" />
      <div className="hx-hero-grain" aria-hidden="true" />

      <div className="wrap hx-hero-inner hz-layout" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
        <div className="hz-copy">
          <div className="hx-hero-copy" key={i} aria-live="polite">
            {s.kicker && (
              <span className="hz-pill">
                <i aria-hidden="true" />
                {s.kicker}
              </span>
            )}
            <h1>
              <span className="hx-line">
                <span>{s.line1}</span>
              </span>
              {s.line2 && (
                <span className="hx-line gold">
                  <span>
                    {s.line2}
                    <svg className="hz-swoosh" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M4 17 C 70 5, 150 3, 205 11 S 282 21, 296 7" />
                    </svg>
                  </span>
                </span>
              )}
            </h1>
          </div>
          <p className="hx-hero-lead">A CBSE school in Ahmedabad from Nursery to Grade 11 — small classes, a green two-acre campus and teachers who know every child.</p>
          <div className="hx-hero-actions">
            <Link to="/admissions/inquiry" className="hx-btn gold">
              Apply for admission <ArrowRight />
            </Link>
            {s.link ? (
              /^https?:\/\//.test(s.link) ? (
                <a href={s.link} className="hx-btn glass" target="_blank" rel="noopener noreferrer">
                  Find out more <ArrowUpRight />
                </a>
              ) : (
                <Link to={s.link} className="hx-btn glass">
                  Find out more <ArrowRight />
                </Link>
              )
            ) : (
              <Link to="/admissions/visit" className="hx-btn glass">
                <CalendarCheck /> Book a campus visit
              </Link>
            )}
            <button type="button" className="hx-play" onClick={openVideo}>
              <span>
                <Play size={16} fill="currentColor" />
              </span>
              Watch our film
            </button>
          </div>
          <ul className="hz-facts">
            <li>
              <b>1:15</b>
              <span>One teacher for every fifteen children</span>
            </li>
            <li>
              <b>2 acres</b>
              <span>Green, safe and sunlit campus</span>
            </li>
            <li>
              <b>Nursery–11</b>
              <span>CBSE · Science &amp; Commerce</span>
            </li>
          </ul>
        </div>

        {/* Arch stage: the slideshow framed like a school archway, with the motto seal and floating cards */}
        <div className="hz-stage">
          <div className="hz-arch-outline" aria-hidden="true" />
          <div className="hz-arch" aria-hidden="true">
            {slides.map((x, n) => (
              <img key={x.src} src={x.src} alt="" className={n === i ? 'on' : ''} loading={n === 0 ? 'eager' : 'lazy'} />
            ))}
            <span className="hz-arch-shine" />
          </div>

          <div className="hz-seal" aria-hidden="true">
            <svg viewBox="0 0 200 200">
              <defs>
                <path id="hz-ring" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
              </defs>
              <text textLength="500" lengthAdjust="spacing">
                <textPath href="#hz-ring">{`${SCHOOL.mottoTransliteration} · ${SCHOOL.mottoEnglish} · `.toUpperCase()}</textPath>
              </text>
            </svg>
            <img src="/brand/crest.png" alt="" />
          </div>

          <div className="hz-card hz-award">
            <span className="hz-card-icon" aria-hidden="true">
              <Trophy size={18} />
            </span>
            <div>
              <small>Award winning</small>
              <strong>{SCHOOL.award}</strong>
            </div>
          </div>

          {slides.length > 1 && (
            <button type="button" className="hz-card hz-next" onClick={() => setI((i + 1) % slides.length)} aria-label={`Next slide: ${next.line1} ${next.line2}`}>
              <img src={next.src} alt="" />
              <span>
                <small>Up next</small>
                <strong>{next.line1}</strong>
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}

          <svg className="hz-spark s1" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" />
          </svg>
          <svg className="hz-spark s2" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" />
          </svg>
          <svg className="hz-spark s3" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" />
          </svg>
        </div>
      </div>

      <div className="wrap hx-hero-foot">
        <div className="hx-dots" role="group" aria-label="Choose a slide">
          {slides.map((x, n) => (
            <button key={x.src} type="button" className={n === i ? 'on' : ''} onClick={() => setI(n)} aria-label={`Slide ${n + 1}: ${x.line1} ${x.line2}`} aria-current={n === i}>
              <i style={v({ '--dur': `${SLIDE_MS}ms` })} key={n === i ? `on-${i}` : 'off'} />
              <span>0{n + 1}</span>
            </button>
          ))}
          <button type="button" className="hx-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </div>
      <a href="#explore" className="hx-scroll">
        Scroll to explore <ChevronDown size={16} />
      </a>
    </section>
  );
}

/* =====================================================================
   2. Explore Lakshaya — filterable bento grid
   ===================================================================== */

type Cat = 'Story' | 'Learning' | 'Spaces' | 'Life' | 'Care' | 'Admissions';
const CATS: ('All' | Cat)[] = ['All', 'Story', 'Learning', 'Spaces', 'Life', 'Care', 'Admissions'];

type Tile =
  | { kind: 'photo'; cat: Cat; title: string; text: string; to: string; src: string; size?: 'wide' | 'tall' | 'big' }
  | { kind: 'stat'; cat: Cat; big: string; title: string; to: string; tone: 'gold' | 'navy' }
  | { kind: 'quote'; cat: Cat; to: string }
  | { kind: 'admissions'; cat: Cat };

const TILES: Tile[] = [
  { kind: 'photo', cat: 'Story', size: 'big', title: 'Our story', text: 'An initiative of the Agrawal Group — a school built around children.', to: '/about', src: '/images/school_hero_students.jpg' },
  { kind: 'admissions', cat: 'Admissions' },
  { kind: 'stat', cat: 'Care', big: '1:15', title: 'One teacher for every fifteen children', to: '/about', tone: 'gold' },
  { kind: 'quote', cat: 'Story', to: '/about/motto' },
  { kind: 'photo', cat: 'Learning', title: 'How we teach', text: 'A well formed mind over a well filled one.', to: '/curriculum/objectives', src: full(img.beyondLessons[7]) },
  { kind: 'photo', cat: 'Spaces', size: 'wide', title: 'Earthquake-resistant campus', text: 'Sunlit, cross-ventilated smart classrooms.', to: '/focus/earthquake-resistant-campus', src: full(img.amenities[0]) },
  { kind: 'stat', cat: 'Spaces', big: '2 acres', title: 'Of green, safe campus', to: '/facility/environment', tone: 'navy' },
  { kind: 'photo', cat: 'Life', title: 'Sport every day', text: 'Skating, karate, cricket, chess and more.', to: '/focus/sports-activities', src: '/images/karate_championship.jpg' },
  { kind: 'photo', cat: 'Learning', size: 'tall', title: 'Five ways to grow', text: 'Mind, body, heart, creativity and values.', to: '/curriculum/areas-of-development', src: '/images/art_exhibition.jpg' },
  { kind: 'photo', cat: 'Life', title: 'Field trips', text: 'Seed to harvest at the Shilaj farm.', to: '/focus/field-trips', src: '/images/shilaj_farm.jpg' },
  { kind: 'photo', cat: 'Care', title: 'Counselling & care', text: 'Support for students and parents.', to: '/facility/counselling', src: full(img.environment[1]) },
  { kind: 'stat', cat: 'Learning', big: '8 labs', title: 'Exploratory labs for science and discovery', to: '/curriculum/objectives', tone: 'navy' },
  { kind: 'photo', cat: 'Life', size: 'wide', title: 'Festivals & celebrations', text: 'Christmas, pajama parties and more.', to: '/focus/festivals', src: '/images/pajama_celebration.jpg' },
];

function TileCard({ t }: { t: Tile }) {
  if (t.kind === 'admissions')
    return (
      <div className="hx-tile hx-tile-adm">
        <span className="hx-tile-tag">Admissions {SCHOOL.admissionsYear}</span>
        <h3>Join the Lakshaya family</h3>
        <p>Nursery to Grade 11 · CBSE</p>
        <div className="hx-adm-links">
          <Link to="/admissions/inquiry">
            <PenLine size={16} /> Apply online
          </Link>
          <Link to="/admissions/visit">
            <CalendarCheck size={16} /> Book a visit
          </Link>
          <Link to="/admissions">
            <BookOpenCheck size={16} /> Admission process
          </Link>
          <Link to="/policies/transport">
            <Compass size={16} /> Transport
          </Link>
        </div>
      </div>
    );
  if (t.kind === 'stat')
    return (
      <Link to={t.to} className={`hx-tile hx-tile-stat ${t.tone}`} onMouseMove={tilt} onMouseLeave={untilt}>
        <span className="hx-tile-tag">{t.cat}</span>
        <strong>{t.big}</strong>
        <span>{t.title}</span>
        <ArrowUpRight className="hx-tile-go" />
      </Link>
    );
  if (t.kind === 'quote')
    return (
      <Link to={t.to} className="hx-tile hx-tile-quote" onMouseMove={tilt} onMouseLeave={untilt}>
        <span className="hx-tile-tag">Our motto</span>
        <span className="hx-deva" lang="sa">
          {SCHOOL.mottoSanskrit}
        </span>
        <em>“{SCHOOL.mottoEnglish}.”</em>
        <ArrowUpRight className="hx-tile-go" />
      </Link>
    );
  return (
    <Link to={t.to} className={`hx-tile hx-tile-photo${t.size ? ` ${t.size}` : ''}`} onMouseMove={tilt} onMouseLeave={untilt}>
      <img src={t.src} alt="" loading="lazy" />
      <span className="hx-tile-shine" aria-hidden="true" />
      <span className="hx-tile-tag">{t.cat}</span>
      <span className="hx-tile-body">
        <h3>{t.title}</h3>
        <span>{t.text}</span>
      </span>
      <ArrowUpRight className="hx-tile-go" />
    </Link>
  );
}

function Explore() {
  const [cat, setCat] = useState<'All' | Cat>('All');
  return (
    <section className="hx-section hx-explore" id="explore">
      <div className="wrap">
        <Head kicker="Explore Lakshaya" title={<>Everything a parent <em>wants to know</em></>} />
        <div className="hx-pills" role="tablist" aria-label="Filter topics" data-reveal>
          {CATS.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="hx-bento" key={cat}>
          {TILES.map((t, n) => {
            const show = cat === 'All' || t.cat === cat;
            const size = t.kind === 'photo' ? t.size ?? '' : t.kind === 'admissions' ? 'tall' : '';
            return (
              <div key={n} className={`hx-cell ${size}${show ? '' : ' out'}`} aria-hidden={!show} style={v({ '--d': `${(n % 6) * 60}ms` })}>
                <TileCard t={t} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   3. How children learn — sticky stacking cards (the school's own programme)
   ===================================================================== */

const WAYS = [
  { title: 'Multi-sensorial learning', text: 'Children make sense of the world through sight, touch, sound, taste and smell — so our programme uses all five senses.', src: '/images/art_exhibition.jpg', to: '/curriculum/researched-curriculum' },
  { title: 'Multiple intelligences', text: 'Built on Dr. Howard Gardner’s theory: every child learns in different ways and at a different pace, so we teach in many ways.', src: full(img.beyondLessons[7]), to: '/curriculum/researched-curriculum' },
  { title: 'Theme-based learning', text: 'Each year is organised into themes that connect subjects through activities, songs, stories, games and field trips.', src: '/images/shilaj_farm.jpg', to: '/curriculum/researched-curriculum' },
  { title: 'Learning by doing', text: 'Hands-on, minds-on activities. Children are active problem-solvers; teachers are facilitators who guide them.', src: '/images/science_quiz.jpg', to: '/curriculum/learning-beyond-lessons' },
];

function Learning() {
  return (
    <section className="hx-section hx-learn">
      <div className="wrap">
        <Head
          kicker="How children learn here"
          title={<>The Lakshaya <em>programme</em></>}
          action={
            <Link to="/curriculum/objectives" className="hx-link" data-reveal>
              Our curriculum <ArrowRight size={16} />
            </Link>
          }
        />
        <div className="hx-classes" data-reveal>
          {PROGRAMS.map((p) => {
            const senior = p.name.startsWith('Grades');
            return (
              <Link key={p.name} to="/admissions" className="hx-class">
                <strong>{senior ? 'Grades 1 – 11' : p.grade}</strong>
                <span>Age {senior ? '6+' : p.age}</span>
              </Link>
            );
          })}
        </div>
        <div className="hx-stack">
          {WAYS.map((w, n) => (
            <article key={w.title} className="hx-stack-card" style={v({ '--n': n })}>
              <div className="hx-stack-img">
                <img src={w.src} alt="" loading="lazy" />
              </div>
              <div className="hx-stack-body">
                <span className="hx-stack-no">0{n + 1}</span>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                <Link to={w.to} className="hx-link">
                  Read more <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   4. Proudly awarded — achievements marquee
   ===================================================================== */

function Awards() {
  const items = NEWS.map((n) => ({ title: n.title, detail: n.detail }));
  const row = [...items, ...items];
  return (
    <section className="hx-awards" aria-label="Awards and achievements">
      <div className="wrap hx-awards-head">
        <span className="hx-kicker light">Proudly awarded</span>
        <Link to="/achievements" className="hx-link light">
          All achievements <ArrowRight size={16} />
        </Link>
      </div>
      <div className="hx-marquee">
        <div className="hx-marquee-track">
          {row.map((x, n) => (
            <div key={n} className="hx-award" aria-hidden={n >= items.length}>
              <Trophy size={18} />
              <span>
                <strong>{x.title}</strong>
                <small>{x.detail}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   5. Spaces — expanding photo panels
   ===================================================================== */

const SPACES = [
  { title: 'Our campus', text: 'An earthquake-resistant building full of light.', src: full(img.amenities[1]) },
  { title: 'Classrooms', text: 'Bright, smart and cross-ventilated.', src: full(img.campus[1]) },
  { title: 'Amphitheatre', text: 'Assemblies, shows and celebrations.', src: full(img.amenities[6]) },
  { title: 'Reading corner', text: 'Cosy, colourful places to read.', src: full(img.amenities[5]) },
  { title: 'Play area', text: 'Safe spaces to climb, run and play.', src: full(img.amenities[2]) },
  { title: 'Activity hall', text: 'Dance, karate and more.', src: full(img.amenities[7]) },
];

function Spaces() {
  const [open, setOpen] = useState(3);
  return (
    <section className="hx-section hx-spaces">
      <div className="wrap">
        <Head
          kicker="World of spaces"
          title={<>Places made for <em>learning &amp; play</em></>}
          action={
            <Link to="/facility/environment" className="hx-link" data-reveal>
              Campus & facilities <ArrowRight size={16} />
            </Link>
          }
        />
        <div className="hx-panels" data-reveal>
          {SPACES.map((s, n) => (
            <button
              key={s.title}
              type="button"
              className={`hx-panel${open === n ? ' open' : ''}`}
              onMouseEnter={() => setOpen(n)}
              onFocus={() => setOpen(n)}
              onClick={() => setOpen(n)}
              aria-expanded={open === n}
            >
              <img src={s.src} alt="" loading="lazy" />
              <span className="hx-panel-shade" aria-hidden="true" />
              <span className="hx-panel-no">0{n + 1}</span>
              <span className="hx-panel-body">
                <strong>{s.title}</strong>
                <small>{s.text}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   6. Numbers band
   ===================================================================== */

type NumberItem = { n?: number; raw?: string; prefix?: string; suffix?: string; label: string };
const BUILT_IN_NUMBERS: NumberItem[] = [
  { n: 35, suffix: '+', label: 'Years of Agrawal Group heritage' },
  { n: 2, suffix: ' acres', label: 'Green, safe campus' },
  { n: 15, prefix: '1:', label: 'Teacher to students' },
  { n: 8, label: 'Exploratory laboratories' },
  { n: 8, label: 'Clubs across four houses' },
];

/** "25+" → 25 with suffix "+", "1:15" → prefix "1:" and 15; anything else is shown as written. */
function toNumberItem({ label, value }: { label: string; value: string }): NumberItem {
  const m = value.trim().match(/^(\D*?|\d+:)(\d{1,6})(\D*)$/);
  return m ? { prefix: m[1] || undefined, n: Number(m[2]), suffix: m[3] || undefined, label } : { raw: value, label };
}

function Numbers({ facts }: { facts?: { label: string; value: string }[] }) {
  const items = facts?.length ? facts.map(toNumberItem) : BUILT_IN_NUMBERS;
  return (
    <section className="hx-numbers">
      <div className="hx-numbers-bg" data-parallax="0.12" aria-hidden="true" />
      <div className="wrap">
        <Head kicker="Lakshaya in numbers" title={<>Small enough to care, <em>big enough to inspire</em></>} light center />
        <div className="hx-numbers-row">
          {items.map((x, n) => (
            <div key={x.label} className="hx-number" data-reveal style={v({ '--d': `${n * 90}ms` })}>
              <strong>
                {x.n === undefined ? (
                  x.raw
                ) : (
                  <>
                    {x.prefix}
                    <CountUp to={x.n} />
                    {x.suffix && <small>{x.suffix}</small>}
                  </>
                )}
              </strong>
              <span>{x.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   7. Events that inspire — photo rail
   ===================================================================== */

function Events() {
  const rail = useRef<HTMLDivElement | null>(null);
  const move = useCallback((dir: number) => {
    const el = rail.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 720), behavior: reduced() ? 'auto' : 'smooth' });
  }, []);
  return (
    <section className="hx-section hx-events">
      <div className="wrap">
        <Head
          kicker="Events that inspire"
          title={<>Life beyond the <em>classroom</em></>}
          action={
            <div className="hx-rail-nav" data-reveal>
              <button type="button" onClick={() => move(-1)} aria-label="Previous events">
                <ArrowLeft size={18} />
              </button>
              <button type="button" onClick={() => move(1)} aria-label="More events">
                <ArrowRight size={18} />
              </button>
              <Link to="/gallery" className="hx-link">
                View all <ArrowRight size={16} />
              </Link>
            </div>
          }
        />
      </div>
      <div className="hx-rail" ref={rail} tabIndex={0} aria-label="Events, scroll sideways">
        {FOCUS.map((f) => {
          const id = img[f.imageKey]?.[0];
          return (
            <Link key={f.slug} to={`/focus/${f.slug}`} className="hx-event" onMouseMove={tilt} onMouseLeave={untilt}>
              <span className="hx-event-img">{id && <img src={thumb(id)} alt="" loading="lazy" />}</span>
              <span className="hx-event-body">
                <h3>{f.title}</h3>
                <span>{f.excerpt}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* =====================================================================
   8. Visit invitation — photo band with the real admission steps
   ===================================================================== */

const STEPS = ['Fill the application form', 'Submit it at the school office', 'No test, no interview', 'Confirm & submit documents'];

function Visit() {
  return (
    <section className="hx-visit">
      <div className="hx-visit-media" data-parallax="-0.18" aria-hidden="true">
        <img src="/media/hero/hurdle-race.webp" alt="" loading="lazy" />
      </div>
      <div className="hx-visit-shade" aria-hidden="true" />
      <div className="wrap hx-visit-grid">
        <div data-reveal>
          <span className="hx-kicker light">Admissions {SCHOOL.admissionsYear}</span>
          <h2>
            The best way to choose a school is to <em>walk through it.</em>
          </h2>
          <div className="hx-hero-actions">
            <Link to="/admissions/visit" className="hx-btn gold">
              <CalendarCheck /> Book a campus visit
            </Link>
            <Link to="/admissions/inquiry" className="hx-btn glass">
              Apply online <ArrowRight />
            </Link>
          </div>
          <div className="hx-visit-contact">
            <a href={tel()}>
              <Phone size={16} /> {SCHOOL.phones.join('  ·  ')}
            </a>
            <a href={SCHOOL.mapLink} target="_blank" rel="noopener noreferrer">
              <MapPin size={16} /> Get directions
            </a>
          </div>
        </div>
        <ol className="hx-steps" data-reveal style={v({ '--d': '150ms' })}>
          <li className="hx-steps-title">How admission works</li>
          {STEPS.map((s, n) => (
            <li key={s}>
              <span>0{n + 1}</span>
              {s}
            </li>
          ))}
          <li className="hx-steps-more">
            <Link to="/admissions" className="hx-link light">
              Admission details & FAQs <ArrowRight size={16} />
            </Link>
          </li>
        </ol>
      </div>
    </section>
  );
}

export function HomePage() {
  usePageTitle('Home');
  const cms = useHomeCms();
  return (
    <div className="hx-home">
      <Hero cms={cms?.slides} />
      <Explore />
      <Learning />
      <Awards />
      <Spaces />
      <Numbers facts={cms?.facts} />
      <Events />
      <Visit />
    </div>
  );
}
