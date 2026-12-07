import { useEffect, useRef } from 'react';
import { 
  Brain, 
  Dumbbell, 
  Heart, 
  Palette, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Quote, 
  ChevronLeft, 
  ChevronRight,
  Compass,
  Pause,
  Play
} from 'lucide-react';
import { useSiteUi } from './ui';
import { useSlideshow } from './useSlideshow';
import { Link } from '../router';

interface Pillar {
  id: string;
  number: string;
  name: string;
  sanskritAspect: string;
  sanskritMeaning: string;
  icon: typeof Brain;
  tagline: string;
  summary: string;
  bullets: string[];
  quote: string;
  quoteAuthor: string;
  signatureFacility: string;
  image: string;
  imageAlt: string;
  badge: string;
  color: string;
  accentBg: string;
}

const PILLARS: Pillar[] = [
  {
    id: 'intellectual',
    number: '01',
    name: 'Intellectual Agility',
    sanskritAspect: 'धी (Dhee)',
    sanskritMeaning: 'Keen Intellect & Analytical Wisdom',
    icon: Brain,
    tagline: 'Thinking critically rather than memorizing passively',
    summary:
      'We empower children to question, experiment, formulate hypotheses, and deduce logically through our 8 exploratory laboratories, Discovery Science Quizzes, and hands-on coding & robotics.',
    bullets: [
      'Inquiry-based empirical science in 8 fully equipped exploratory laboratories',
      'Mental mathematics, logic reasoning & inter-school Olympiad training',
      'Coding, algorithm logic & interactive smart panels in every classroom'
    ],
    quote: 'A well formed mind is better than just a well filled one.',
    quoteAuthor: 'Lakshaya Academic Philosophy',
    signatureFacility: '8 Discovery Science & Robotics Labs',
    image: '/images/science_quiz.jpg',
    imageAlt: 'Lakshaya students conducting discovery science experiments',
    badge: '8 Science Labs',
    color: '#0b2c6b',
    accentBg: 'rgba(11, 44, 107, 0.08)'
  },
  {
    id: 'physical',
    number: '02',
    name: 'Physical Vitality & Grit',
    sanskritAspect: 'बल (Bala)',
    sanskritMeaning: 'Physical Strength, Agility & Resilience',
    icon: Dumbbell,
    tagline: 'Building stamina, martial discipline & sportsmanship',
    summary:
      'Sports are fundamental to character formation at Lakshaya. Through our certified All-India Shito-Ryu Karate Dojo, speed skating championship rink, and 2-acre open lawns, students learn courage and resilience.',
    bullets: [
      'All-India Shito-Ryu Karate Dojo training state & national gold medalists',
      'Dedicated speed skating track and championship inter-school tournaments',
      'Daily morning lawn athletics, hoop drills, yoga & cardiovascular stamina'
    ],
    quote: 'Physical vigor and discipline lay the foundation for a lifetime of resilience.',
    quoteAuthor: 'Shito-Ryu Karate Dojo Master',
    signatureFacility: 'All-India Shito-Ryu Dojo & Skating Rink',
    image: '/images/karate_championship.jpg',
    imageAlt: 'Lakshaya Shito-Ryu Karate champions with their medals',
    badge: 'Gold Medalists Dojo',
    color: '#d7271e',
    accentBg: 'rgba(215, 39, 30, 0.08)'
  },
  {
    id: 'emotional',
    number: '03',
    name: 'Emotional Security & Joy',
    sanskritAspect: 'आनन्द (Ananda)',
    sanskritMeaning: 'Unconditional Joy, Peace & Empathy',
    icon: Heart,
    tagline: 'A safe, loving home away from home',
    summary:
      'A happy, emotionally secure child is a fearless learner. With an intimate 1:15 ratio, every student is genuinely known, cherished, and guided without fear of harsh comparison or ridicule.',
    bullets: [
      'Caring, emotionally supportive educators and certified child counselors',
      'Zero-tolerance anti-bullying framework & safe, cross-ventilated corridors',
      'Celebration of individuality, collaborative teamwork & peer empathy'
    ],
    quote: 'At Lakshaya, each child will feel safe, secure, respected and loved in a home away from home.',
    quoteAuthor: 'Ms. Neha Agrawal, Principal',
    signatureFacility: 'Warm Pre-School Wing & Guidance Cell',
    image: '/images/pajama_celebration.jpg',
    imageAlt: 'Happy children celebrating during Lakshaya annual celebrations',
    badge: '27th ECI Award Winner',
    color: '#b01f17',
    accentBg: 'rgba(176, 31, 23, 0.08)'
  },
  {
    id: 'creative',
    number: '04',
    name: 'Creative Imagination',
    sanskritAspect: 'सृजन (Srijana)',
    sanskritMeaning: 'Creative Manifestation & Artistic Voice',
    icon: Palette,
    tagline: 'Giving wings to self-expression, arts & wonder',
    summary:
      'Visual arts, pottery, theater, vocal music, and public stage speaking give vibrant expression to a child’s inner imagination. Our Annual Art Exhibition and beloved Pajama Parties celebrate self-expression.',
    bullets: [
      'Annual Lakshaya Art Exhibition displaying hundreds of student works',
      'Clay pottery studio, mixed-media canvas & cultural theater arts',
      'Public speaking and stage assemblies from pre-primary to high school'
    ],
    quote: 'The most effective kind of education is that a child should play amongst lovely things.',
    quoteAuthor: 'Plato • Lakshaya Arts Credo',
    signatureFacility: 'Campus Art Studio & Open Amphitheater',
    image: '/images/art_exhibition.jpg',
    imageAlt: 'Annual student art and sculpture exhibition at Lakshaya campus',
    badge: 'Annual Art Exhibition',
    color: '#8a7424',
    accentBg: 'rgba(232, 217, 139, 0.25)'
  },
  {
    id: 'ethical',
    number: '05',
    name: 'Ethical Roots & Lineage',
    sanskritAspect: 'धर्म (Dharma)',
    sanskritMeaning: 'Integrity, Compassion & Social Duty',
    icon: ShieldCheck,
    tagline: 'Knowledge is the Supreme Goal • Jnanam Paramam Dhyeyam',
    summary:
      'Backed by the 35-year philanthropic heritage of the Agrawal Group of Companies. We cultivate integrity, reverence for elders, environmental stewardship at Shilaj Farm, and civic duty.',
    bullets: [
      'Ancient Sanskrit motto: ज्ञानं परमं ध्येयम् (Knowledge is the Supreme Goal)',
      'Hands-on organic farming & ecological empathy at Shilaj Eco Farm',
      'Philanthropic awareness, charity drives & active community service'
    ],
    quote: 'Our thrust is making a real, lasting contribution to society through value-centered education.',
    quoteAuthor: 'Agrawal Group Trust Credo',
    signatureFacility: 'Shilaj Eco-Farm & Heritage Assemblies',
    image: '/images/school_hero_students.jpg',
    imageAlt: 'Lakshaya students in assembly under the school crest',
    badge: '35-Yr Group Lineage',
    color: '#1e4fa1',
    accentBg: 'rgba(30, 79, 161, 0.08)'
  }
];

export function DevelopmentalPentagonSection() {
  const { openQuickEnquiry } = useSiteUi();
  const show = useSlideshow(PILLARS.length, { interval: 7000 });
  const swipeStart = useRef<number | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const current = PILLARS[show.index];

  // Keep the active tab visible inside the horizontally scrollable tab row (mobile) without scrolling the page.
  useEffect(() => {
    const bar = tabsRef.current;
    const tab = bar?.children[show.index] as HTMLElement | undefined;
    if (!bar || !tab || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollTo({ left: tab.offsetLeft - bar.offsetLeft - 16, behavior: 'smooth' });
  }, [show.index]);

  return (
    <section
      className="section bg-white lis-pentagon-section lis-5d-frame"
      id="developmental-pentagon"
      ref={show.rootRef}
      aria-roledescription="carousel"
      aria-label="Five developmental dimensions"
    >
      <div className="wrap">
        <div className="lis-pentagon-header-wrap">
          <div className="lis-5d-head" data-reveal>
            <div>
              <span className="eyebrow">The Lakshaya Developmental Pentagon</span>
              <h2>
                Nurturing the <em>Whole Child</em> in 5 Dimensions
              </h2>
              <p className="lis-5d-intro">
                Inspired by ancient Indian wisdom and 21st-century pedagogy: a child&apos;s intellect, body, emotions, creativity and values grow in harmony.
              </p>
            </div>
              <div className="lis-pentagon-controls">
                <button type="button" className="lis-arrow-btn light" onClick={show.prev} aria-label="Previous dimension">
                  <ChevronLeft size={18} />
                </button>
                <span className="lis-p-counter" aria-live="polite">
                  {current.number} / 0{PILLARS.length}
                </span>
                <button type="button" className="lis-arrow-btn light" onClick={show.next} aria-label="Next dimension">
                  <ChevronRight size={18} />
                </button>
                {show.autoplayEnabled && (
                  <button
                    type="button"
                    className="lis-arrow-btn light"
                    onClick={show.toggleUserPaused}
                    aria-label={show.userPaused ? 'Resume auto-play' : 'Pause auto-play'}
                    title={show.userPaused ? 'Resume auto-play' : 'Pause auto-play'}
                  >
                    {show.userPaused ? <Play size={15} /> : <Pause size={15} />}
                  </button>
                )}
              </div>
          </div>

          <div className="lis-pentagon-tabs-bar" ref={tabsRef} role="tablist" aria-label="Developmental dimensions" onKeyDown={show.onTabKeyDown}>
            {PILLARS.map((p, idx) => {
              const PIcon = p.icon;
              const isSelected = idx === show.index;
              return (
                <button
                  key={p.id}
                  id={`pentagon-tab-${p.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`pentagon-panel-${p.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  className={`lis-pentagon-tab-pill${isSelected ? ' active' : ''}`}
                  onClick={() => show.go(idx)}
                  style={{ ['--pillar-color' as string]: p.color }}
                >
                  <span className="pill-icon-box">
                    <PIcon size={16} />
                  </span>
                  <span className="pill-text-wrap">
                    <span className="pill-num">
                      {p.number} · {p.sanskritAspect}
                    </span>
                    <strong className="pill-title">{p.name}</strong>
                  </span>
                  {isSelected && show.autoplayEnabled && <span key={show.index} {...show.progressProps} />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="lis-pentagon-stage-card" {...show.pauseProps} style={{ ['--pillar-color' as string]: current.color }}>
          {/* All panels share one grid cell: the card is always as tall as the longest panel, so nothing jumps. */}
          <div className="lis-stack">
            {PILLARS.map((p, idx) => {
              const PIcon = p.icon;
              const isActive = idx === show.index;
              return (
                <div
                  key={p.id}
                  id={`pentagon-panel-${p.id}`}
                  role="tabpanel"
                  aria-labelledby={`pentagon-tab-${p.id}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={`lis-stack-item lis-pentagon-stage-info${isActive ? ' active' : ''}`}
                >
                  <div className="lis-stage-top-meta">
                    <span className="lis-stage-badge" style={{ color: p.color, backgroundColor: p.accentBg }}>
                      <PIcon size={14} />
                      <span>
                        Dimension {p.number} • {p.sanskritAspect}
                      </span>
                    </span>
                    <span className="lis-stage-meaning">{p.sanskritMeaning}</span>
                  </div>

                  <h3 className="lis-stage-title">{p.name}</h3>
                  <p className="lis-stage-tagline">“{p.tagline}”</p>
                  <p className="lis-stage-summary">{p.summary}</p>

                  <div className="lis-stage-bullets-box">
                    <h4>Real-world practice at Lakshaya</h4>
                    <ul>
                      {p.bullets.map((b) => (
                        <li key={b}>
                          <CheckCircle2 size={16} style={{ color: p.color, flexShrink: 0, marginTop: 2 }} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lis-stage-actions">
                    <button type="button" className="btn red" onClick={() => openQuickEnquiry?.()}>
                      <span>Inquire for Admissions</span>
                      <ArrowRight size={15} />
                    </button>
                    <Link to="/curriculum/areas-of-development" className="btn ghost">
                      Explore all 5 dimensions
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="lis-pentagon-stage-media"
            onPointerDown={(e) => {
              swipeStart.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (swipeStart.current === null) return;
              const dx = e.clientX - swipeStart.current;
              swipeStart.current = null;
              if (Math.abs(dx) > 50) (dx < 0 ? show.next : show.prev)();
            }}
          >
            <div className="lis-stage-img-wrap">
              {PILLARS.map((p, idx) => (
                <img
                  key={p.id}
                  src={p.image}
                  alt={idx === show.index ? p.imageAlt : ''}
                  aria-hidden={idx !== show.index}
                  decoding="async"
                  loading="lazy"
                  draggable={false}
                  className={`lis-stage-img${idx === show.index ? ' active' : ''}`}
                />
              ))}
              <div className="lis-stage-media-gradient" />

              <span className="lis-stage-photo-badge" key={`badge-${current.id}`}>
                <Sparkles size={12} />
                <span>{current.badge}</span>
              </span>

              <div className="lis-stage-facility-chip" key={`chip-${current.id}`}>
                <span className="chip-icon" style={{ background: current.color }}>
                  <Compass size={15} />
                </span>
                <div>
                  <small>Signature facility</small>
                  <strong>{current.signatureFacility}</strong>
                </div>
              </div>

              <blockquote className="lis-stage-quote-overlay" key={`quote-${current.id}`}>
                <Quote size={18} className="quote-mark" />
                <p>“{current.quote}”</p>
                <cite>— {current.quoteAuthor}</cite>
              </blockquote>

              <div className="lis-stage-dots" role="group" aria-label="Choose a dimension">
                {PILLARS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    className={idx === show.index ? 'active' : ''}
                    onClick={() => show.go(idx)}
                    aria-label={`Show ${p.name}`}
                    aria-current={idx === show.index}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
