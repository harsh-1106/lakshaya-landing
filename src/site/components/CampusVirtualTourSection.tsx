import { useState, useEffect } from 'react';
import { Maximize2, Compass, ChevronRight, ChevronLeft, X, Calendar } from 'lucide-react';
import { SectionHead, useSiteUi } from './ui';

interface SpaceItem {
  id: string;
  title: string;
  category: 'Classrooms & Labs' | 'Sports & Martial Arts' | 'Shilaj Eco Farm' | 'Arts & Traditions';
  caption: string;
  image: string;
  badge: string;
}

const SPACES: SpaceItem[] = [
  {
    id: 's1',
    title: 'Sunlit Smart Classrooms',
    category: 'Classrooms & Labs',
    caption: 'Cross-ventilated, daylight-flooded classrooms equipped with interactive smart panels, child-safe ergonomic desks, and inspiring learning corners.',
    image: '/images/school_hero_students.jpg',
    badge: 'Smart Digital'
  },
  {
    id: 's2',
    title: 'Discovery Science & Robotics Labs',
    category: 'Classrooms & Labs',
    caption: 'Modern empirical apparatus where students explore Physics, Chemistry, Biology, Mathematics, and hands-on coding & robotics experiments.',
    image: '/images/science_quiz.jpg',
    badge: '8 Labs'
  },
  {
    id: 's3',
    title: 'All-India Shito-Ryu Karate Dojo',
    category: 'Sports & Martial Arts',
    caption: 'Dedicated indoor martial arts arena training state and national gold medalists under certified black belt senseis in discipline and self-defence.',
    image: '/images/karate_championship.jpg',
    badge: 'Gold Medalists'
  },
  {
    id: 's4',
    title: 'Speed Skating Rink & Track',
    category: 'Sports & Martial Arts',
    caption: 'Smooth, custom-engineered outdoor skating rink where Lakshaya speed skaters train for inter-school medal tournaments and develop coordination.',
    image: '/images/skating_championship.jpg',
    badge: 'Championship Track'
  },
  {
    id: 's5',
    title: 'Shilaj Farm Eco-Learning Excursions',
    category: 'Shilaj Eco Farm',
    caption: 'A living open-air laboratory where students engage in hands-on organic farming, soil biodiversity observation, and environmental stewardship.',
    image: '/images/shilaj_farm.jpg',
    badge: 'Organic Farm'
  },
  {
    id: 's6',
    title: 'Annual Lakshaya Art Exhibition',
    category: 'Arts & Traditions',
    caption: 'An extensive campus showcase displaying hundreds of student paintings, pottery sculptures, paper crafts, and mixed-media installations.',
    image: '/images/art_exhibition.jpg',
    badge: 'Student Works'
  },
  {
    id: 's7',
    title: 'Annual Christmas Pajama Party Tradition',
    category: 'Arts & Traditions',
    caption: 'A cherished annual Lakshaya tradition fostering warmth, joyous cross-cultural celebration, community bonding, and delightful festive memories.',
    image: '/images/pajama_celebration.jpg',
    badge: 'Cherished Tradition'
  },
  {
    id: 's8',
    title: 'Expansive 2-Acre Assembly Lawns',
    category: 'Sports & Martial Arts',
    caption: 'Lush green lawns providing ample open space for morning assemblies, hoop drills, sports training, and joyful recess games in fresh air.',
    image: '/media/hero/hoops-on-the-lawn.webp',
    badge: '2-Acre Green'
  }
];

const CATEGORIES = [
  'All Spaces',
  'Classrooms & Labs',
  'Sports & Martial Arts',
  'Shilaj Eco Farm',
  'Arts & Traditions'
] as const;

export function CampusVirtualTourSection() {
  const [activeCategory, setActiveCategory] = useState<string>('All Spaces');
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const { openQuickEnquiry } = useSiteUi();

  const filtered = activeCategory === 'All Spaces'
    ? SPACES
    : SPACES.filter((s) => s.category === activeCategory);

  const activePhoto = photoIndex !== null ? filtered[photoIndex] : null;

  const handlePrev = () => {
    if (photoIndex === null) return;
    setPhotoIndex((photoIndex - 1 + filtered.length) % filtered.length);
  };

  const handleNext = () => {
    if (photoIndex === null) return;
    setPhotoIndex((photoIndex + 1) % filtered.length);
  };

  useEffect(() => {
    if (photoIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPhotoIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [photoIndex, filtered.length]);

  return (
    <section className="section bg-white lis-tour-section" id="campus-spaces">
      <div className="wrap">
        <div className="lis-tour-header-wrap">
          <SectionHead
            eyebrow="Campus Spaces & Facilities"
            title={
              <>
                Take a <em>Virtual Tour</em> of Our 2-Acre Campus
              </>
            }
            intro="Designed from the ground up for seismic safety, cross-ventilation, and joyful exploratory learning on Sardar Patel Ring Road, Ahmedabad."
          />

          {/* Filter Pill Tabs */}
          <div className="lis-tour-pills-row" role="tablist" aria-label="Campus spaces categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`lis-tour-pill-btn${activeCategory === cat ? ' active' : ''}`}
                onClick={() => {
                  setActiveCategory(cat);
                  setPhotoIndex(null);
                }}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Spaces Bento Grid */}
        <div className="lis-tour-grid">
          {filtered.map((space, index) => (
            <article 
              key={space.id} 
              className={`lis-tour-card${index === 0 || index === 4 ? ' featured' : ''}`}
              onClick={() => setPhotoIndex(index)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPhotoIndex(index);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`View photo: ${space.title}`}
            >
              <div className="lis-tour-card-img-wrap">
                <img 
                  src={space.image} 
                  alt={space.title} 
                  className="lis-tour-card-img"
                  loading="lazy"
                  decoding="async"
                />
                <div className="lis-tour-card-overlay">
                  <span className="lis-tour-expand-pill">
                    <Maximize2 size={13} />
                    <span>View Photo</span>
                  </span>
                </div>
                <span className="lis-tour-badge">{space.badge}</span>
              </div>

              <div className="lis-tour-card-body">
                <span className="lis-tour-card-cat">{space.category}</span>
                <h3 className="lis-tour-card-title">{space.title}</h3>
                <p className="lis-tour-card-caption">{space.caption}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Tour Booking Banner */}
        <div className="lis-tour-invite-banner" data-reveal>
          <div className="lis-tour-invite-content">
            <div className="lis-tour-invite-badge">
              <Compass size={16} />
              <span>Experience It In Person</span>
            </div>
            <h3>Want to Walk Through Our Campus?</h3>
            <p>
              We invite parents to visit our 2-acre green campus, meet our caring educators, and explore our 8 exploratory labs firsthand.
            </p>
          </div>
          <button 
            type="button" 
            className="btn gold lis-tour-invite-btn"
            onClick={() => openQuickEnquiry?.()}
          >
            <Calendar size={16} />
            <span>Schedule Campus Walkthrough</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Lightbox / Fullscreen Modal with Next/Prev Controls */}
      {activePhoto && (
        <div className="lis-photo-modal-backdrop" onClick={() => setPhotoIndex(null)}>
          <div 
            className="lis-photo-modal-card" 
            onClick={(e) => e.stopPropagation()} 
            role="dialog" 
            aria-modal="true"
          >
            <button 
              type="button" 
              className="lis-photo-modal-close" 
              onClick={() => setPhotoIndex(null)}
              aria-label="Close photo preview"
            >
              <X size={20} />
            </button>

            {/* Modal Next / Prev controls */}
            <button
              type="button"
              className="lis-modal-nav-btn prev"
              onClick={handlePrev}
              aria-label="Previous facility photo"
            >
              <ChevronLeft size={24} />
            </button>

            <button
              type="button"
              className="lis-modal-nav-btn next"
              onClick={handleNext}
              aria-label="Next facility photo"
            >
              <ChevronRight size={24} />
            </button>

            <div className="lis-photo-modal-img-wrap">
              <img src={activePhoto.image} alt={activePhoto.title} />
            </div>

            <div className="lis-photo-modal-footer">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span className="lis-tour-badge" style={{ position: 'static' }}>{activePhoto.badge}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600 }}>
                  Photo {(photoIndex ?? 0) + 1} of {filtered.length}
                </span>
              </div>
              <h4>{activePhoto.title}</h4>
              <p>{activePhoto.caption}</p>
              <button 
                type="button" 
                className="btn red sm" 
                onClick={() => {
                  setPhotoIndex(null);
                  openQuickEnquiry?.();
                }}
                style={{ marginTop: 12 }}
              >
                Inquire & Visit This Facility
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
