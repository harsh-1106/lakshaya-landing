import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  Calculator,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Flame,
  FlaskConical,
  Medal,
  Pause,
  Play,
  Send,
  Sprout,
  Trophy,
} from 'lucide-react';
import { Link } from '../router';
import { SCHOOL } from '../data/content';
import { useSiteUi } from './ui';
import { publicApi } from '../../services/schoolApi';
import { ApiError } from '../../services/api';
import { useSlideshow } from './useSlideshow';
import { CountUp } from './CountUp';

type SlideCta = { label: string; to?: string; grade?: string };

interface HeroSlide {
  id: string;
  chapter: string;
  eyebrow: string;
  eyebrowIcon: typeof Award;
  titleLead: string;
  titleEm: string;
  titleTail: string;
  lead: string;
  cta: SlideCta;
  image: string;
  imageAlt: string;
  /** CSS object-position so faces stay in frame on every screen size. */
  focus?: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'aim-high',
    chapter: 'Aim High',
    eyebrow: 'An Agrawal Group initiative · 35-year lineage',
    eyebrowIcon: Award,
    titleLead: 'Where every child learns to ',
    titleEm: 'aim high',
    titleTail: '.',
    lead: 'A new-age co-educational CBSE school in Ahmedabad, blending hi-tech learning with deep-rooted values on a green, earthquake-resistant 2-acre campus.',
    cta: { label: 'Admission Inquiry' },
    image: '/images/school_hero_students.jpg',
    imageAlt: 'Lakshaya International School students on campus',
    focus: '60% 40%',
  },
  {
    id: 'early-years',
    chapter: 'Early Years',
    eyebrow: '27th ECI National Education Award · Best Pre-School',
    eyebrowIcon: Trophy,
    titleLead: 'Ahmedabad’s ',
    titleEm: 'award-winning',
    titleTail: ' early years.',
    lead: 'Joyful, play-based learning for ages 2.5 to 5 with Montessori materials, phonics, and a gentle 1:8 to 1:10 teacher ratio.',
    cta: { label: 'Explore Pre-Primary', grade: 'Pre-Nursery (2.5+ yrs)' },
    image: '/images/pajama_celebration.jpg',
    imageAlt: 'Pre-primary children celebrating together at Lakshaya',
    focus: '50% 35%',
  },
  {
    id: 'labs',
    chapter: '8 Science Labs',
    eyebrow: 'Researched curriculum · Smart classrooms',
    eyebrowIcon: FlaskConical,
    titleLead: 'Curious minds, ',
    titleEm: 'hands-on',
    titleTail: ' discovery.',
    lead: 'Physics, chemistry, biology, maths, robotics and computer labs that turn questions into experiments from the foundational grades to Grade 11.',
    cta: { label: 'Our Curriculum Focus', to: '/focus/curriculum-focus' },
    image: '/images/science_quiz.jpg',
    imageAlt: 'Lakshaya students at the Discovery Science Quiz',
    focus: '50% 40%',
  },
  {
    id: 'beyond',
    chapter: 'Beyond Class',
    eyebrow: 'Shito-Ryu Karate · Speed skating · Shilaj Eco Farm',
    eyebrowIcon: Medal,
    titleLead: 'Champions ',
    titleEm: 'beyond',
    titleTail: ' the classroom.',
    lead: 'State and national medals in karate and skating, organic farming at Shilaj, art exhibitions and stage performances: confidence built every day.',
    cta: { label: 'Sports & Activities', to: '/focus/sports-activities' },
    image: '/images/karate_championship.jpg',
    imageAlt: 'Lakshaya karate champions with their medals',
    focus: '50% 30%',
  },
  {
    id: 'roots',
    chapter: 'Rooted in Nature',
    eyebrow: 'Field trips · Eco-learning · Values',
    eyebrowIcon: Sprout,
    titleLead: 'Learning that grows ',
    titleEm: 'real roots',
    titleTail: '.',
    lead: 'From seed to harvest at Shilaj Farm, children learn responsibility, patience and respect for the world around them.',
    cta: { label: 'See Field Trips', to: '/focus/field-trips' },
    image: '/images/shilaj_farm.jpg',
    imageAlt: 'Lakshaya students on a field trip to Shilaj Farm',
    focus: '50% 45%',
  },
];

const GRADE_OPTIONS = [
  'Pre-Nursery (2.5+ yrs)',
  'Nursery (3+ yrs)',
  'Junior KG (4+ yrs)',
  'Senior KG (5+ yrs)',
  'Grades 1-5 (Primary Wing)',
  'Grades 6-8 (Middle Wing)',
  'Grade 9 (CBSE)',
  'Grade 10 (CBSE)',
  'Grade 11 (Science Stream)',
  'Grade 11 (Commerce Stream)',
];

/** Age (as on 1 June) -> recommended grade; `option` always matches a GRADE_OPTIONS entry. */
function getEligibility(age: number) {
  if (age <= 2) return { grade: 'Pre-Nursery', option: GRADE_OPTIONS[0], wing: 'Early Years Foundation', focus: 'Montessori playway, sensory-motor play & joy', ratio: '1:8' };
  if (age === 3) return { grade: 'Nursery', option: GRADE_OPTIONS[1], wing: 'Early Years Foundation', focus: 'Language, motor skills & social bonding', ratio: '1:8' };
  if (age === 4) return { grade: 'Junior KG', option: GRADE_OPTIONS[2], wing: 'Early Years Foundation', focus: 'Foundational phonics, numbers & arts', ratio: '1:10' };
  if (age === 5) return { grade: 'Senior KG', option: GRADE_OPTIONS[3], wing: 'Early Years Foundation', focus: 'Reading readiness, math concepts & creativity', ratio: '1:10' };
  if (age <= 10) return { grade: `Grade ${age - 5}`, option: GRADE_OPTIONS[4], wing: 'Primary Wing (Grades 1-5)', focus: 'Inquiry science, math logic & Shilaj Farm trips', ratio: '1:15' };
  if (age <= 13) return { grade: `Grade ${age - 5}`, option: GRADE_OPTIONS[5], wing: 'Middle Wing (Grades 6-8)', focus: 'Labs, robotics, Discovery Quiz & karate', ratio: '1:15' };
  if (age === 14) return { grade: 'Grade 9', option: GRADE_OPTIONS[6], wing: 'Secondary (CBSE)', focus: 'Board foundations & mentoring', ratio: '1:15' };
  if (age === 15) return { grade: 'Grade 10', option: GRADE_OPTIONS[7], wing: 'Secondary (CBSE)', focus: 'Board preparation & mock assessments', ratio: '1:15' };
  return { grade: 'Grade 11', option: GRADE_OPTIONS[8], wing: 'Senior Secondary (CBSE)', focus: 'Science & Commerce streams, career guidance', ratio: '1:15' };
}

const TRUST = [
  { value: 35, suffix: '+', label: 'Years of Agrawal Group lineage' },
  { value: 27, suffix: 'th', label: 'ECI National Education Award' },
  { value: 2, suffix: ' acres', label: 'Green, secure campus' },
  { value: 15, prefix: '1:', label: 'Student–teacher ratio' },
];

export function HeroSlider() {
  const show = useSlideshow(SLIDES.length, { interval: 7000 });
  const { openVideo, openQuickEnquiry } = useSiteUi();

  const [cardTab, setCardTab] = useState<'inquiry' | 'calculator'>('inquiry');
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formGrade, setFormGrade] = useState(GRADE_OPTIONS[1]);
  const [formSuccess, setFormSuccess] = useState(false);
  const [calcAge, setCalcAge] = useState(4);
  const calculated = getEligibility(calcAge);

  const [formBusy, setFormBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const handleHeroFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) return;
    setFormBusy(true);
    setFormError('');
    try {
      await publicApi.submitInquiry({
        type: 'admission',
        name: formName.trim(),
        phone: formPhone.trim(),
        grade: formGrade,
        message: 'Would like to book a campus walkthrough (session 2026-27).',
        source: 'Homepage hero card',
      });
      setFormSuccess(true);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not send your request. Please call us instead.');
    } finally {
      setFormBusy(false);
    }
  };

  const phoneHref = `tel:${SCHOOL.phones[0].replace(/\s/g, '')}`;

  return (
    <>
      <section className="lh-hero" aria-label="Lakshaya International School highlights" aria-roledescription="carousel" ref={show.rootRef}>
        {/* Cinematic background: cross-fading photos with a slow zoom */}
        <div className="lh-bg" aria-hidden="true">
          {SLIDES.map((s, i) => (
            <div key={s.id} className={`lh-bg-slide${i === show.index ? ' active' : ''}`}>
              <img src={s.image} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: s.focus }} />
            </div>
          ))}
          <div className="lh-bg-shade" />
          <div className="lh-bg-grain" />
        </div>

        <div className="wrap lh-grid">
          {/* Left: story */}
          <div className="lh-copy">
            <div className="lh-motto" lang="sa">
              <span className="lh-motto-deva">ज्ञानं परमं ध्येयम्</span>
              <span className="lh-motto-en" lang="en">Knowledge is the supreme goal</span>
            </div>

            <div className="lis-stack" {...show.pauseProps}>
              {SLIDES.map((s, i) => {
                const active = i === show.index;
                const Heading = i === 0 ? 'h1' : 'h2';
                const Icon = s.eyebrowIcon;
                return (
                  <div
                    key={s.id}
                    id={`lh-panel-${s.id}`}
                    role="tabpanel"
                    aria-labelledby={`lh-tab-${s.id}`}
                    aria-hidden={!active}
                    inert={!active}
                    className={`lis-stack-item lh-panel${active ? ' active' : ''}`}
                  >
                    <span className="lh-eyebrow">
                      <Icon size={14} />
                      <span>{s.eyebrow}</span>
                    </span>
                    <Heading className="lh-title">
                      {s.titleLead}
                      <em>{s.titleEm}</em>
                      {s.titleTail}
                    </Heading>
                    <p className="lh-lead">{s.lead}</p>
                    <div className="lh-actions">
                      {s.cta.to ? (
                        <Link to={s.cta.to} className="btn red lh-cta">
                          {s.cta.label} <ArrowRight size={16} />
                        </Link>
                      ) : (
                        <button type="button" className="btn red lh-cta" onClick={() => openQuickEnquiry?.(s.cta.grade)}>
                          {s.cta.label} <ArrowRight size={16} />
                        </button>
                      )}
                      <button type="button" className="lh-play" onClick={openVideo}>
                        <span className="lh-play-ring">
                          <Play size={16} fill="currentColor" />
                        </span>
                        <span>
                          <strong>Watch our story</strong>
                          <small>Life on campus, on film</small>
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <dl className="lh-trust">
              {TRUST.map((t) => (
                <div key={t.label}>
                  <dt>
                    {t.prefix}
                    <CountUp to={t.value} />
                    {t.suffix && <span className="lh-trust-suffix">{t.suffix}</span>}
                  </dt>
                  <dd>{t.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: admissions card */}
          <div className="lh-card-col" {...show.pauseProps}>
            <div className="lis-hero-interactive-card">
              <div className="lis-hero-card-header">
                <div className="lis-card-live-tag">
                  <Flame size={14} className="flame-icon" />
                  <span>Admissions open 2026-27</span>
                </div>
                <h2 className="lis-card-title">Book a campus walkthrough</h2>
                <p className="lis-card-sub">A counsellor will call you within one working day.</p>

                <div className="lis-hero-card-tab-bar" role="tablist" aria-label="Admissions tools">
                  <button type="button" role="tab" aria-selected={cardTab === 'inquiry'} className={`lis-h-tab${cardTab === 'inquiry' ? ' active' : ''}`} onClick={() => setCardTab('inquiry')}>
                    <Calendar size={13} />
                    <span>Quick Inquiry</span>
                  </button>
                  <button type="button" role="tab" aria-selected={cardTab === 'calculator'} className={`lis-h-tab${cardTab === 'calculator' ? ' active' : ''}`} onClick={() => setCardTab('calculator')}>
                    <Calculator size={13} />
                    <span>Grade Finder</span>
                  </button>
                </div>
              </div>

              {cardTab === 'inquiry' && (
                <div className="lis-hero-card-body">
                  {formSuccess ? (
                    <div className="lis-hero-card-success" role="status">
                      <CheckCircle2 size={40} className="success-icon" />
                      <h3>Visit request received!</h3>
                      <p>
                        Thank you, <strong>{formName}</strong>. Our counsellor will call <strong>{formPhone}</strong> to confirm your slot.
                      </p>
                      <div className="lis-card-success-actions">
                        <a
                          href={`https://wa.me/919099785000?text=${encodeURIComponent(`Hi Lakshaya Admissions, I enquired for ${formGrade}. My name is ${formName}.`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn gold sm"
                          style={{ width: '100%' }}
                        >
                          Chat on WhatsApp
                        </a>
                        <button
                          type="button"
                          className="btn ghost-light sm"
                          onClick={() => {
                            setFormSuccess(false);
                            setFormName('');
                            setFormPhone('');
                          }}
                          style={{ width: '100%', marginTop: 8 }}
                        >
                          Submit another enquiry
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleHeroFormSubmit} className="lis-hero-card-form">
                      <div className="lis-card-field">
                        <label htmlFor="h-grade">Class / grade</label>
                        <select id="h-grade" value={formGrade} onChange={(e) => setFormGrade(e.target.value)}>
                          {GRADE_OPTIONS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="lh-field-row">
                        <div className="lis-card-field">
                          <label htmlFor="h-name">Parent name *</label>
                          <input id="h-name" type="text" required autoComplete="name" placeholder="e.g. Anand Patel" value={formName} onChange={(e) => setFormName(e.target.value)} />
                        </div>
                        <div className="lis-card-field">
                          <label htmlFor="h-phone">Mobile / WhatsApp *</label>
                          <input
                            id="h-phone"
                            type="tel"
                            required
                            inputMode="tel"
                            autoComplete="tel"
                            pattern="[0-9+\s\-]{10,15}"
                            title="Enter a valid 10-digit mobile number"
                            placeholder="98765 43210"
                            value={formPhone}
                            onChange={(e) => setFormPhone(e.target.value)}
                          />
                        </div>
                      </div>
                      {formError && (
                        <p role="alert" style={{ color: '#fecaca', fontSize: '0.85rem', margin: '0 0 8px' }}>
                          {formError}
                        </p>
                      )}
                      <button type="submit" className="btn red lis-card-submit-btn" disabled={formBusy}>
                        <span>{formBusy ? 'Sending…' : 'Schedule campus visit'}</span>
                        <ArrowRight size={16} />
                      </button>
                      <div className="lis-card-footer-note">
                        <span>Prefer to talk? Call </span>
                        <a href={phoneHref}>{SCHOOL.phones[0]}</a>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {cardTab === 'calculator' && (
                <div className="lis-hero-card-body lis-calc-body">
                  <div className="lis-calc-slider-box">
                    <div className="lis-calc-val-row">
                      <label htmlFor="h-age">Child’s age as on 1 June</label>
                      <strong className="lis-calc-age-bubble">{calcAge} years</strong>
                    </div>
                    <input id="h-age" type="range" min="2" max="16" step="1" value={calcAge} onChange={(e) => setCalcAge(Number(e.target.value))} className="lis-calc-range" />
                    <div className="lis-calc-range-marks" aria-hidden="true">
                      <span>2y</span>
                      <span>5y</span>
                      <span>10y</span>
                      <span>16y</span>
                    </div>
                  </div>
                  <div className="lis-calc-result-card" aria-live="polite">
                    <span className="lis-calc-wing-tag">{calculated.wing}</span>
                    <h4 className="lis-calc-grade-name">Recommended: {calculated.grade}</h4>
                    <p className="lis-calc-focus">{calculated.focus}</p>
                    <div className="lis-calc-meta">
                      <span>
                        <strong>Ratio:</strong> {calculated.ratio}
                      </span>
                      <span>
                        <strong>Board:</strong> CBSE
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn gold sm"
                    onClick={() => {
                      setFormGrade(calculated.option);
                      setCardTab('inquiry');
                    }}
                    style={{ width: '100%', marginTop: 12 }}
                  >
                    Enquire for {calculated.grade}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chapter navigator */}
        <div className="lh-chapters-wrap">
          <div className="wrap lh-chapters">
            <div className="lh-chapter-list" role="tablist" aria-label="Hero slides" onKeyDown={show.onTabKeyDown}>
              {SLIDES.map((s, i) => {
                const active = i === show.index;
                return (
                  <button
                    key={s.id}
                    id={`lh-tab-${s.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`lh-panel-${s.id}`}
                    tabIndex={active ? 0 : -1}
                    className={`lh-chapter${active ? ' active' : ''}${i < show.index ? ' done' : ''}`}
                    onClick={() => show.go(i)}
                  >
                    <span className="lh-chapter-track">{active && show.autoplayEnabled && <span key={show.index} {...show.progressProps} />}</span>
                    <span className="lh-chapter-num">0{i + 1}</span>
                    <span className="lh-chapter-label">{s.chapter}</span>
                  </button>
                );
              })}
            </div>
            <div className="lh-controls">
              {show.autoplayEnabled && (
                <button type="button" className="lh-ctrl" onClick={show.toggleUserPaused} aria-label={show.userPaused ? 'Resume slideshow' : 'Pause slideshow'}>
                  {show.userPaused ? <Play size={15} /> : <Pause size={15} />}
                </button>
              )}
              <button type="button" className="lh-ctrl" onClick={show.prev} aria-label="Previous slide">
                <ChevronLeft size={18} />
              </button>
              <button type="button" className="lh-ctrl" onClick={show.next} aria-label="Next slide">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Admissions quick actions, overlapping the hero edge */}
      <nav className="wrap lh-quick" aria-label="Admissions quick actions">
        <button type="button" className="lh-quick-tile primary" onClick={() => openQuickEnquiry?.()}>
          <span className="lh-quick-icon">
            <Send size={20} />
          </span>
          <span className="lh-quick-text">
            <strong>Enquire Now</strong>
            <small>Admissions 2026-27</small>
          </span>
          <ArrowRight size={16} className="lh-quick-arrow" />
        </button>
        <Link to="/admissions/visit" className="lh-quick-tile">
          <span className="lh-quick-icon">
            <CalendarCheck size={20} />
          </span>
          <span className="lh-quick-text">
            <strong>Book a Visit</strong>
            <small>Pick a free time slot</small>
          </span>
          <ArrowRight size={16} className="lh-quick-arrow" />
        </Link>
        <Link to="/admissions" className="lh-quick-tile">
          <span className="lh-quick-icon">
            <ClipboardList size={20} />
          </span>
          <span className="lh-quick-text">
            <strong>Admission Process</strong>
            <small>Steps &amp; documents</small>
          </span>
          <ArrowRight size={16} className="lh-quick-arrow" />
        </Link>
        <a href={SCHOOL.brochure} target="_blank" rel="noopener" className="lh-quick-tile">
          <span className="lh-quick-icon">
            <Download size={20} />
          </span>
          <span className="lh-quick-text">
            <strong>E-Brochure</strong>
            <small>Prospectus PDF</small>
          </span>
          <ArrowRight size={16} className="lh-quick-arrow" />
        </a>
      </nav>
    </>
  );
}
