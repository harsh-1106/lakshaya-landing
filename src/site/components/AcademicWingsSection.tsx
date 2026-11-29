import { useState, type KeyboardEvent } from 'react';
import { 
  Baby, 
  BookOpen, 
  Compass, 
  GraduationCap, 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  Users, 
  Sparkles,
  Award
} from 'lucide-react';
import { SectionHead, useSiteUi } from './ui';
import { Link } from '../router';

interface Wing {
  id: string;
  name: string;
  stage: string;
  ages: string;
  grades: string;
  ratio: string;
  timings: string;
  tagline: string;
  description: string;
  icon: typeof Baby;
  highlights: string[];
  signatureActivity: string;
  curriculumType: string;
  image: string;
}

const WINGS: Wing[] = [
  {
    id: 'pre-primary',
    name: 'Pre-Primary Wing',
    stage: 'Early Years Foundation',
    ages: '2.5 to 5 Years',
    grades: 'Pre-Nursery, Nursery, Jr. KG & Sr. KG',
    ratio: '1:8 to 1:10',
    timings: '08:45 AM – 12:30 PM',
    tagline: 'Winner of the 27th ECI National Education Award for Best Pre-School',
    description:
      'A warm, loving, and joyful environment guided by our belief that every child is born unique and learns best through play, curiosity, and gentle encouragement.',
    icon: Baby,
    highlights: [
      'Montessori sensory-motor apparatus and phonics development',
      'Child-safe ergonomic indoor play arena and activity corners',
      'Gentle socio-emotional development and positive habits',
      'Hands-on nature discovery and joyful celebration traditions'
    ],
    signatureActivity: 'Annual Christmas Pajama Party & Grandparents Day',
    curriculumType: 'Child-Centric Playway & Foundational NEP',
    image: '/images/pajama_celebration.jpg'
  },
  {
    id: 'primary',
    name: 'Primary Wing',
    stage: 'Grades 1 to 5',
    ages: '6 to 10 Years',
    grades: 'Grade 1 through Grade 5',
    ratio: '1:15',
    timings: '07:45 AM – 01:45 PM',
    tagline: 'A well formed mind is better than just a well filled one',
    description:
      'Transitioning from foundational discovery to structured conceptual understanding. We nurture bilingual communication, mathematical logic, inquiry science, and artistic expression.',
    icon: BookOpen,
    highlights: [
      'Inquiry-based mathematics with manipulative models and mental math',
      'Experiential environmental science and organic farming at Shilaj Eco Farm',
      'Introduction to Shito-Ryu Karate martial arts and speed skating',
      'Interactive smart panels in sunlit cross-ventilated classrooms'
    ],
    signatureActivity: 'Shilaj Farm Eco-Learning Excursions & Science Discovery',
    curriculumType: 'CBSE Integrated with Activity-Based Inquiry',
    image: '/images/science_quiz.jpg'
  },
  {
    id: 'middle',
    name: 'Middle School Wing',
    stage: 'Grades 6 to 8',
    ages: '11 to 13 Years',
    grades: 'Grade 6 through Grade 8',
    ratio: '1:15',
    timings: '07:45 AM – 01:45 PM',
    tagline: 'Developing critical inquiry, leadership & collaborative spirit',
    description:
      'Students delve into empirical laboratory experiments, coding, debate, and inter-house competitions across our 4 Houses (Aryabhatta, Raman, Tagore, Nehru) and 8 specialized clubs.',
    icon: Compass,
    highlights: [
      'Full empirical science lab experiments (Physics, Chemistry, Biology)',
      'Computer programming, algorithm logic, and digital literacy',
      '4 Houses & 8 Hobby Clubs fostering teamwork and civic responsibility',
      'All-India Shito-Ryu Karate Dojo medal training and athletics'
    ],
    signatureActivity: 'Inter-House Discovery Quiz & State Karate Championships',
    curriculumType: 'CBSE Middle Curriculum & STEM Labs',
    image: '/images/karate_championship.jpg'
  },
  {
    id: 'senior',
    name: 'Senior Secondary Wing',
    stage: 'Grades 9 to 11 (CBSE)',
    ages: '14 to 17 Years',
    grades: 'Grade 9 to 11 (Science & Commerce)',
    ratio: '1:15',
    timings: '07:45 AM – 02:00 PM',
    tagline: 'Rigorous academic preparation for premier university admissions',
    description:
      'Comprehensive CBSE Board preparation offering rigorous Science and Commerce streams. Guided by veteran faculty with individual mentoring, mock assessments, and career counseling.',
    icon: GraduationCap,
    highlights: [
      'CBSE Science Stream (Physics, Chemistry, Math / Biology, Computer Science)',
      'CBSE Commerce Stream (Accountancy, Business Studies, Economics, Math / IP)',
      'Regular board diagnostic tests, doubt-clearing clinics & masterclasses',
      'Personalized university entrance guidance and alumni mentoring'
    ],
    signatureActivity: 'Board Distinction Mentorship & Annual Research Colloquium',
    curriculumType: 'CBSE Affiliated Senior Secondary Curriculum',
    image: '/media/hero/hurdle-race.webp'
  }
];

export function AcademicWingsSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const { openQuickEnquiry } = useSiteUi();
  const currentWing = WINGS[activeIdx];

  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: activeIdx + 1,
      ArrowDown: activeIdx + 1,
      ArrowLeft: activeIdx - 1,
      ArrowUp: activeIdx - 1,
      Home: 0,
      End: WINGS.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const target = (keys[e.key] + WINGS.length) % WINGS.length;
    setActiveIdx(target);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[target]?.focus();
  };

  return (
    <section className="section bg-parchment-2 lis-wings-section" id="academic-wings">
      <div className="wrap">
        <SectionHead
          eyebrow="Academic Framework & Wings"
          title={
            <>
              From First Steps to <em>Grade 11 CBSE</em> Excellence
            </>
          }
          intro="Every stage of your child’s development is met with specialized pedagogy, loving mentorship, and state-of-the-art facilities."
          action={
            <Link to="/curriculum/objectives" className="text-link">
              Explore Researched Curriculum <ArrowRight size={16} />
            </Link>
          }
        />

        <div className="lis-wings-tabs-row" role="tablist" aria-label="Academic stages" onKeyDown={onTabKeyDown}>
          {WINGS.map((wing, idx) => {
            const Icon = wing.icon;
            const isSelected = idx === activeIdx;
            return (
              <button
                key={wing.id}
                id={`wing-tab-${wing.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`wing-panel-${wing.id}`}
                tabIndex={isSelected ? 0 : -1}
                className={`lis-wing-tab-btn${isSelected ? ' active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="lis-wing-tab-icon">
                  <Icon size={18} />
                </span>
                <span className="lis-wing-tab-labels">
                  <strong>{wing.name}</strong>
                  <span>{wing.stage}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="lis-wing-display-card">
          <div className="lis-stack">
            {WINGS.map((wing, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={wing.id}
                  id={`wing-panel-${wing.id}`}
                  role="tabpanel"
                  aria-labelledby={`wing-tab-${wing.id}`}
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={`lis-stack-item lis-wing-display-content${isActive ? ' active' : ''}`}
                >
                  <div className="lis-wing-meta-pills">
                    <span className="lis-wing-pill gold">
                      <Sparkles size={12} />
                      <span>{wing.curriculumType}</span>
                    </span>
                    <span className="lis-wing-pill">
                      <Users size={12} />
                      <span>Teacher Ratio {wing.ratio}</span>
                    </span>
                    <span className="lis-wing-pill">
                      <Clock size={12} />
                      <span>{wing.timings}</span>
                    </span>
                  </div>

                  <h3 className="lis-wing-display-title">{wing.name}</h3>
                  <span className="lis-wing-grades-tag">
                    {wing.grades} • Ages: {wing.ages}
                  </span>

                  <blockquote className="lis-wing-quote">“{wing.tagline}”</blockquote>

                  <p className="lis-wing-desc">{wing.description}</p>

                  <div className="lis-wing-highlights-list">
                    <h4>Key Pedagogical Focus:</h4>
                    <ul>
                      {wing.highlights.map((h) => (
                        <li key={h}>
                          <CheckCircle2 size={16} className="highlight-check" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lis-wing-signature-box">
                    <span className="sig-label">Signature Learning Activity:</span>
                    <strong className="sig-text">{wing.signatureActivity}</strong>
                  </div>

                  <div className="lis-wing-actions">
                    <button type="button" className="btn red" onClick={() => openQuickEnquiry?.(wing.grades)}>
                      <span>Inquire for {wing.name}</span>
                      <ArrowRight size={16} />
                    </button>
                    <Link to="/admissions" className="btn ghost">
                      Admission Criteria & Documents
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lis-wing-display-media">
            {WINGS.map((w) => (
              <img
                key={w.id}
                src={w.image}
                alt={w.id === currentWing.id ? w.name : ''}
                aria-hidden={w.id !== currentWing.id}
                decoding="async"
                loading="lazy"
                className={`lis-wing-media-img${w.id === currentWing.id ? ' active' : ''}`}
              />
            ))}
            <div className="lis-wing-media-badge">
              <Award size={18} />
              <div>
                <strong>{currentWing.ages}</strong>
                <span>{currentWing.stage}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
