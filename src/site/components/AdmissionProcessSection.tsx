import { 
  FileText, 
  MapPin, 
  HeartHandshake, 
  CheckCircle2, 
  ArrowRight, 
  Calendar, 
  Download, 
  Sparkles
} from 'lucide-react';
import { SectionHead, useSiteUi } from './ui';
import { SCHOOL } from '../data/content';

interface Step {
  step: string;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof FileText;
  tips: string[];
}

const STEPS: Step[] = [
  {
    step: '01',
    title: 'Online Enquiry & Consultation',
    subtitle: 'Quick 30-Second Form or Helpline Call',
    description:
      'Submit an online inquiry via our website or call our dedicated admissions desk. Our counselor will understand your child’s grade requirements and share our official e-brochure.',
    icon: FileText,
    tips: ['Admissions open for Nursery to Grade 11 CBSE', 'Personalized phone consultation available']
  },
  {
    step: '02',
    title: 'Guided Campus Walkthrough',
    subtitle: 'Experience Our 2-Acre Safe Infrastructure',
    description:
      'Visit our green, earthquake-resistant campus on S.P. Ring Road. Tour our 8 exploratory labs, sunlit smart classrooms, Karate dojo, speed skating rink, and interact with our principal.',
    icon: MapPin,
    tips: ['Saturday campus visits encouraged', 'Meet faculty and see real student projects']
  },
  {
    step: '03',
    title: 'Joyful Student-Teacher Interaction',
    subtitle: 'Zero Stress, Informal Readiness Dialogue',
    description:
      'At Lakshaya, we do not conduct high-pressure entrance tests. We hold an affectionate, informal interaction to understand your child’s natural interests, curiosities, and learning pace.',
    icon: HeartHandshake,
    tips: ['Friendly, child-first environment', 'Observation of sensory-motor & communication skills']
  },
  {
    step: '04',
    title: 'Enrollment & Welcome to the Family',
    subtitle: 'Seamless Onboarding into the Lakshaya Community',
    description:
      'Complete the simple admission formalities, document verification, and uniform kit requisition. Your child is officially welcomed into the Lakshaya student fraternity!',
    icon: CheckCircle2,
    tips: ['Welcome kit and academic calendar provided', 'Parent orientation before session starts']
  }
];

export function AdmissionProcessSection() {
  const { openQuickEnquiry } = useSiteUi();

  return (
    <section className="section bg-parchment lis-roadmap-section" id="admission-process">
      <div className="wrap">
        <SectionHead
          eyebrow="Admissions Made Simple"
          title={
            <>
              Your 4-Step <em>Admission Journey</em>
            </>
          }
          intro="Transparent, parent-friendly, and completely stress-free for your child."
          action={
            <button 
              type="button" 
              className="btn red"
              onClick={() => openQuickEnquiry?.()}
            >
              <span>Book Campus Walkthrough</span>
              <ArrowRight size={16} />
            </button>
          }
        />

        {/* Steps Grid */}
        <div className="lis-roadmap-grid">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div 
                key={s.step} 
                className="lis-roadmap-card"
                data-reveal
                style={{ ['--d' as string]: `${idx * 90}ms` }}
              >
                <div className="lis-rm-step-head">
                  <span className="lis-rm-badge">STEP {s.step}</span>
                  <div className="lis-rm-icon-box">
                    <Icon size={20} />
                  </div>
                </div>

                <h3 className="lis-rm-title">{s.title}</h3>
                <span className="lis-rm-sub">{s.subtitle}</span>

                <p className="lis-rm-desc">{s.description}</p>

                <ul className="lis-rm-tips">
                  {s.tips.map((t, i) => (
                    <li key={i}>
                      <Sparkles size={11} className="tip-sparkle" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Quick Helpline Strip */}
        <div className="lis-roadmap-cta-banner" data-reveal>
          <div className="lis-cta-text-block">
            <h4>Ready to secure your child’s seat for AY {SCHOOL.admissionsYear}?</h4>
            <p>Limited seats per class to preserve our dedicated 1:15 student-teacher ratio.</p>
          </div>
          <div className="lis-cta-buttons-block">
            <button 
              type="button" 
              className="btn red"
              onClick={() => openQuickEnquiry?.()}
            >
              <Calendar size={16} />
              <span>Apply Online Now</span>
            </button>
            <a 
              href={SCHOOL.brochure} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn ghost"
            >
              <Download size={16} />
              <span>Official E-Brochure (PDF)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
