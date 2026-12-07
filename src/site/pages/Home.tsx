import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Baby,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Compass,
  FlaskConical,
  GraduationCap,
  Medal,
  MessageCircleHeart,
  Music,
  Palette,
  Play,
  Sprout,
  Sun,
  Trophy,
} from 'lucide-react';
import { Link } from '../router';
import { HOUSES, NEWS, SCHOOL } from '../data/content';
import { LiveCalendar } from './SchoolLife';
import { useSiteUi } from '../components/ui';
import { usePageTitle } from '../components/PageShell';
import { DevelopmentalPentagonSection } from '../components/DevelopmentalPentagonSection';
import { AdmissionProcessSection } from '../components/AdmissionProcessSection';
import { CountUp } from '../components/CountUp';
import { Doodle, Wave } from '../components/Doodles';
import { siteApi, type Post } from '../../services/contentApi';

const RED = '#D7271E';
const BLUE = '#1E4FA1';
const YELLOW = '#E3B91E';
const GREEN = '#2E8B57';

/* ---------- 1. Hero ---------- */

function Hero() {
  const { openQuickEnquiry, openVideo } = useSiteUi();
  return (
    <section className="pl-hero">
      <Doodle kind="star" color={YELLOW} fill size={42} style={{ top: '14%', left: '4%' }} />
      <Doodle kind="squiggle" color={BLUE} size={70} style={{ bottom: '18%', left: '42%' }} />
      <Doodle kind="spark" color={RED} size={36} style={{ top: '10%', right: '44%' }} />
      <Doodle kind="cloud" color={GREEN} size={60} style={{ top: '8%', right: '6%' }} />

      <div className="wrap pl-hero-grid">
        <div className="pl-hero-copy">
          <span className="pl-sticker pl-in" style={{ ['--c' as string]: YELLOW, ['--i' as string]: 0 }}>
            <Sun size={16} /> Admissions open · 2027-28
          </span>
          <h1 className="pl-in" style={{ ['--i' as string]: 1 }}>
            Where curious kids grow into <span className="pl-mark">confident</span> young leaders.
          </h1>
          <p className="pl-in" style={{ ['--i' as string]: 2 }}>
            A joyful, values-first CBSE school in Ahmedabad — from Pre-Nursery to Grade 11, on a green, safe 2-acre campus where every child is known by name.
          </p>
          <div className="pl-hero-actions pl-in" style={{ ['--i' as string]: 3 }}>
            <Link to="/admissions/visit" className="pl-btn" style={{ ['--c' as string]: RED }}>
              <CalendarCheck /> Book a campus visit
            </Link>
            <button type="button" className="pl-btn ghost" onClick={() => openQuickEnquiry?.()}>
              <MessageCircleHeart /> Ask us anything
            </button>
            <button type="button" className="pl-play" onClick={openVideo} aria-label="Watch the school video">
              <span>
                <Play size={18} fill="currentColor" />
              </span>
              Watch our story
            </button>
          </div>
          <div className="pl-houses-mini pl-in" style={{ ['--i' as string]: 4 }} aria-label="Our four houses">
            {HOUSES.map((h) => (
              <span key={h.name} style={{ ['--c' as string]: h.hex }} title={h.name}>
                {h.name.split(' ')[0]}
              </span>
            ))}
          </div>
        </div>

        <div className="pl-hero-art">
          <div className="pl-blob">
            <img src="/images/school_hero_students.jpg" alt="Lakshaya students walking together on campus" width={900} height={1100} fetchPriority="high" />
          </div>
          <div className="pl-badge b1" style={{ ['--c' as string]: YELLOW }}>
            <Trophy size={20} />
            <span>
              <strong>27th ECI Award</strong>Best Pre-School
            </span>
          </div>
          <div className="pl-badge b2" style={{ ['--c' as string]: GREEN }}>
            <Sprout size={20} />
            <span>
              <strong>2-acre</strong>green campus
            </span>
          </div>
          <div className="pl-badge b3" style={{ ['--c' as string]: BLUE }}>
            <BookOpen size={20} />
            <span>
              <strong>1 : 15</strong>teacher ratio
            </span>
          </div>
          <Doodle kind="plane" color={BLUE} size={64} style={{ bottom: '-2%', left: '-6%' }} />
        </div>
      </div>
      <Wave color="#ffffff" />
    </section>
  );
}

/* ---------- 2. Houses ribbon ---------- */

function HousesRibbon() {
  const words = HOUSES.flatMap((h) => h.values.slice(0, 4).map((v) => ({ v, c: h.hex })));
  const row = [...words, ...words];
  return (
    <div className="pl-ribbon" aria-hidden="true">
      <div className="pl-ribbon-track">
        {row.map((w, i) => (
          <span key={i} style={{ ['--c' as string]: w.c }}>
            {w.v} <Doodle kind="star" color={w.c} fill size={14} />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- 3. Grow with us ---------- */

const STAGES = [
  { icon: Baby, title: 'Pre-Primary', ages: '2.5 – 5 years', text: 'Play, phonics and big feelings — in a warm, award-winning early-years wing.', c: YELLOW, to: '/curriculum/researched-curriculum' },
  { icon: BookOpen, title: 'Primary', ages: 'Grades 1 – 5', text: 'Hands-on maths, stories, science corners and our Shilaj farm trips.', c: GREEN, to: '/curriculum/objectives' },
  { icon: Compass, title: 'Middle', ages: 'Grades 6 – 8', text: 'Labs, coding, debates, houses and clubs that build real confidence.', c: BLUE, to: '/curriculum/areas-of-development' },
  { icon: GraduationCap, title: 'Senior', ages: 'Grades 9 – 11', text: 'CBSE board focus with mentoring, Science and Commerce streams.', c: RED, to: '/curriculum/learning-beyond-lessons' },
];

function GrowWithUs() {
  return (
    <section className="pl-section">
      <div className="wrap">
        <div className="pl-head" data-reveal>
          <span className="pl-kicker" style={{ ['--c' as string]: GREEN }}>
            Grow with us
          </span>
          <h2>
            One school, <span className="pl-mark" style={{ ['--c' as string]: YELLOW }}>every stage</span> of growing up
          </h2>
        </div>
        <div className="pl-stages">
          {STAGES.map((s, i) => (
            <div key={s.title} className="pl-reveal-wrap" style={{ ['--d' as string]: `${i * 80}ms` }} data-reveal>
              <Link to={s.to} className="pl-stage" style={{ ['--c' as string]: s.c }}>
                <span className="pl-stage-icon">
                  <s.icon />
                </span>
                <span className="pl-stage-ages">{s.ages}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="pl-stage-go">
                  Explore <ArrowRight size={16} />
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. Numbers ---------- */

function Numbers() {
  const items = [
    { n: 35, suffix: '+', label: 'years of Agrawal Group lineage', c: RED },
    { n: 2, suffix: ' acres', label: 'of green, safe campus', c: GREEN },
    { n: 15, prefix: '1:', label: 'student–teacher ratio', c: BLUE },
    { n: 8, label: 'exploratory labs', c: YELLOW },
  ];
  return (
    <section className="pl-numbers">
      <div className="wrap pl-numbers-grid">
        {items.map((x, i) => (
          <div key={x.label} className="pl-reveal-wrap" style={{ ['--d' as string]: `${i * 80}ms` }} data-reveal>
            <div className={`pl-number${x.c === YELLOW ? ' dark' : ''}`} style={{ ['--c' as string]: x.c, ['--r' as string]: `${i % 2 ? 2 : -2}deg` }}>
              <strong>
                {x.prefix}
                <CountUp to={x.n} />
                {x.suffix}
              </strong>
              <span className="pl-number-label">{x.label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 5. A day at Lakshaya ---------- */

const DAY = [
  { time: '7:45', title: 'Morning assembly', text: 'Prayer, news and a thought for the day.', img: '/images/school_hero_students.jpg', icon: Sun, c: YELLOW },
  { time: '9:00', title: 'Learning by doing', text: 'Labs, quizzes and smart classrooms.', img: '/images/science_quiz.jpg', icon: FlaskConical, c: BLUE },
  { time: '11:00', title: 'Sports & karate', text: 'Skating, karate and lawn games.', img: '/images/karate_championship.jpg', icon: Medal, c: RED },
  { time: '12:00', title: 'Art & music', text: 'Painting, pottery and the stage.', img: '/images/art_exhibition.jpg', icon: Palette, c: GREEN },
  { time: 'Trips', title: 'Out in nature', text: 'Seed-to-harvest at Shilaj farm.', img: '/images/shilaj_farm.jpg', icon: Sprout, c: GREEN },
  { time: 'Fests', title: 'Celebrations', text: 'Festivals, pajama parties and more.', img: '/images/pajama_celebration.jpg', icon: Music, c: YELLOW },
];

function DayAtLakshaya() {
  return (
    <section className="pl-section pl-day">
      <Wave color="#fff3d6" flip />
      <div className="pl-day-inner">
        <div className="wrap">
          <div className="pl-head" data-reveal>
            <span className="pl-kicker" style={{ ['--c' as string]: RED }}>
              A day at Lakshaya
            </span>
            <h2>
              Busy, curious and <span className="pl-mark" style={{ ['--c' as string]: GREEN }}>full of fun</span>
            </h2>
          </div>
        </div>
        <div className="pl-day-track" tabIndex={0} aria-label="A day at Lakshaya, scroll sideways">
          {DAY.map((d, i) => (
            <article key={d.title} className="pl-day-card" style={{ ['--c' as string]: d.c, ['--r' as string]: `${i % 2 ? 1.5 : -1.5}deg` }}>
              <div className="pl-day-photo">
                <img src={d.img} alt="" loading="lazy" />
                <span className="pl-day-time">{d.time}</span>
              </div>
              <div className="pl-day-body">
                <span className="pl-day-icon">
                  <d.icon size={18} />
                </span>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <Wave color="#fff3d6" />
    </section>
  );
}

/* ---------- 6. What's happening ---------- */

function Happening() {
  const [posts, setPosts] = useState<Pick<Post, 'id' | 'title' | 'excerpt' | 'publishedAt' | 'category'>[] | null>(null);
  useEffect(() => {
    siteApi
      .posts({ type: 'achievement', limit: 4 })
      .then((r) => setPosts(r.items))
      .catch(() => setPosts([]));
  }, []);
  const list = posts && posts.length ? posts : NEWS.slice(0, 4).map((n, i) => ({ id: String(i), title: n.title, excerpt: n.detail, publishedAt: n.date, category: n.tag }));
  const colors = [RED, BLUE, YELLOW, GREEN];
  return (
    <section className="pl-section">
      <div className="wrap">
        <div className="pl-head" data-reveal>
          <span className="pl-kicker" style={{ ['--c' as string]: BLUE }}>
            What&apos;s happening
          </span>
          <h2>
            Proud moments & <span className="pl-mark" style={{ ['--c' as string]: RED }}>what&apos;s next</span>
          </h2>
        </div>
        <div className="pl-happening">
          <div className="pl-wins">
            {list.map((p, i) => (
              <div key={p.id} className="pl-reveal-wrap" style={{ ['--d' as string]: `${i * 70}ms` }} data-reveal>
                <article className="pl-win" style={{ ['--c' as string]: colors[i % 4] }}>
                  <span className="pl-win-icon">
                    <Trophy size={18} />
                  </span>
                  <div>
                    <span className="pl-win-meta">
                      {p.publishedAt ? new Date(p.publishedAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : ''}
                      {p.category ? ` · ${p.category}` : ''}
                    </span>
                    <h3>{p.title}</h3>
                    {p.excerpt && <p>{p.excerpt}</p>}
                  </div>
                </article>
              </div>
            ))}
            <Link to="/school-life" className="pl-btn ghost" style={{ alignSelf: 'flex-start' }}>
              All news & achievements <ArrowRight />
            </Link>
          </div>
          <div className="pl-cal-card" data-reveal>
            <span className="pl-tape" aria-hidden="true" />
            <LiveCalendar compact />
            <Link to="/school-life" className="pl-btn small" style={{ ['--c' as string]: BLUE, marginTop: 14, width: '100%' }}>
              <CalendarDays /> Full calendar
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 7. Polaroid wall ---------- */

const POLAROIDS = [
  { src: '/media/hero/hoops-on-the-lawn.webp', cap: 'Hoops on the lawn' },
  { src: '/images/skating_championship.jpg', cap: 'Skating champions' },
  { src: '/media/hero/christmas-party.webp', cap: 'Christmas party' },
  { src: '/images/art_exhibition.jpg', cap: 'Art exhibition' },
  { src: '/media/hero/hurdle-race.webp', cap: 'Sports day' },
];

function PolaroidWall() {
  return (
    <section className="pl-section pl-polaroids-sec">
      <div className="wrap">
        <div className="pl-head center" data-reveal>
          <span className="pl-kicker" style={{ ['--c' as string]: YELLOW }}>
            Snapshots
          </span>
          <h2>
            Little moments, <span className="pl-mark" style={{ ['--c' as string]: BLUE }}>big smiles</span>
          </h2>
        </div>
        <div className="pl-polaroids">
          {POLAROIDS.map((p, i) => (
            <div key={p.src} className="pl-reveal-wrap pl-polaroid-wrap" style={{ ['--d' as string]: `${i * 80}ms` }} data-reveal>
              <figure className="pl-polaroid" style={{ ['--r' as string]: `${[-6, 4, -2, 5, -4][i]}deg` }}>
                <img src={p.src} alt={p.cap} loading="lazy" />
                <figcaption>{p.cap}</figcaption>
              </figure>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 36 }}>
          <Link to="/gallery" className="pl-btn" style={{ ['--c' as string]: GREEN }}>
            Open the gallery <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- 8. Come say hi ---------- */

function SayHi() {
  const { openQuickEnquiry } = useSiteUi();
  return (
    <section className="pl-sayhi">
      <Doodle kind="heart" color="#ffffff" size={46} style={{ top: '18%', left: '8%' }} />
      <Doodle kind="star" color={YELLOW} fill size={40} style={{ bottom: '18%', right: '10%' }} />
      <Doodle kind="loop" color="#ffffff" size={80} style={{ top: '12%', right: '22%', opacity: 0.6 }} />
      <div className="wrap pl-sayhi-inner" data-reveal>
        <h2>Come say hi! 👋</h2>
        <p>Walk our campus, meet our teachers and see where your child will learn and play. It only takes 30 minutes.</p>
        <div className="pl-hero-actions" style={{ justifyContent: 'center' }}>
          <Link to="/admissions/visit" className="pl-btn" style={{ ['--c' as string]: YELLOW, ['--ink' as string]: '#1f1300' }}>
            <CalendarCheck /> Pick a visit time
          </Link>
          <button type="button" className="pl-btn ghost light" onClick={() => openQuickEnquiry?.()}>
            Send an enquiry
          </button>
          <a className="pl-btn ghost light" href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`}>
            Call {SCHOOL.phones[0]}
          </a>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  usePageTitle('Home');
  return (
    <div className="pl-home">
      <Hero />
      <HousesRibbon />
      <GrowWithUs />
      <Numbers />
      <DayAtLakshaya />
      <DevelopmentalPentagonSection />
      <Happening />
      <PolaroidWall />
      <AdmissionProcessSection />
      <SayHi />
    </div>
  );
}
