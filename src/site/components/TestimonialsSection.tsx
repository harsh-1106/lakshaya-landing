import { useEffect, useRef } from 'react';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { SectionHead } from './ui';
import { useSlideshow } from './useSlideshow';

interface Testimonial {
  id: string;
  parentName: string;
  parentRole: string;
  childGrade: string;
  quote: string;
  highlight: string;
  rating: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    parentName: 'Dr. Radhika Mehta',
    parentRole: 'Pediatrician & Mother',
    childGrade: 'Child in Grade 4',
    highlight: 'Tremendous Growth in Confidence & Public Speaking',
    quote:
      'Lakshaya provides a wonderfully balanced atmosphere. My daughter used to be shy, but within months of assembly presentations and encouraging teachers, her speaking confidence blossomed. The faculty truly treats every child as family.',
    rating: 5
  },
  {
    id: 't2',
    parentName: 'Jatin & Pooja Patel',
    parentRole: 'Tech Entrepreneur & Parents',
    childGrade: 'Child in Grade 7',
    highlight: '8 Exploratory Labs & Hands-on Shilaj Eco Farm Visits',
    quote:
      'The 1:15 student-teacher ratio is not just on paper — teachers actually know our son’s strengths and quirks. His interest in science spiked because of the empirical labs and the Shilaj organic farm excursions. Exceptional school!',
    rating: 5
  },
  {
    id: 't3',
    parentName: 'Amit & Shweta Shah',
    parentRole: 'Chartered Accountant & Parents',
    childGrade: 'Child in Senior KG',
    highlight: 'Truly Ahmedabad’s Best Pre-School',
    quote:
      'We chose Lakshaya after visiting several international schools. Lakshaya deserved the 27th ECI National Education Award for best pre-school! Safe campus, loving teachers, and zero stress learning through play. Our son wakes up excited to go to school.',
    rating: 5
  },
  {
    id: 't4',
    parentName: 'Sunita Agrawal',
    parentRole: 'Architect & Mother',
    childGrade: 'Child in Grade 10 (CBSE)',
    highlight: 'All-India Karate Dojo Medals & Academic Distinction',
    quote:
      'Finding a school that takes martial arts and sports as seriously as CBSE academic rigor is rare. My son won a state karate medal through the Shito-Ryu Dojo and has maintained straight-A distinction in science and mathematics.',
    rating: 5
  }
];

export function TestimonialsSection() {
  const show = useSlideshow(TESTIMONIALS.length, { interval: 7000 });
  const trackRef = useRef<HTMLDivElement | null>(null);
  const fromScroll = useRef(false);
  const scrollTimer = useRef<number | null>(null);

  // Index changed by arrows / dots / autoplay -> scroll the track to that card.
  useEffect(() => {
    if (fromScroll.current) {
      fromScroll.current = false;
      return;
    }
    const track = trackRef.current;
    const card = track?.children[show.index] as HTMLElement | undefined;
    if (!track || !card) return;
    const maxLeft = track.scrollWidth - track.clientWidth;
    track.scrollTo({ left: Math.min(card.offsetLeft - track.offsetLeft, maxLeft), behavior: 'smooth' });
  }, [show.index]);

  // User swiped / scrolled the track -> sync the index once scrolling settles.
  const onScroll = () => {
    if (scrollTimer.current) window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => {
      const track = trackRef.current;
      if (!track) return;
      const cards = Array.from(track.children) as HTMLElement[];
      const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
      let nearest = 0;
      if (atEnd && show.index >= cards.length - 1) return;
      cards.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft - track.offsetLeft - track.scrollLeft);
        const best = Math.abs(cards[nearest].offsetLeft - track.offsetLeft - track.scrollLeft);
        if (d < best) nearest = i;
      });
      if (nearest !== show.index && !atEnd) {
        fromScroll.current = true;
        show.go(nearest);
      }
    }, 120);
  };

  return (
    <section className="section bg-white lis-testimonials-section" id="parent-testimonials" ref={show.rootRef} aria-roledescription="carousel" aria-label="Parent testimonials">
      <div className="wrap">
        <SectionHead
          eyebrow="Parent Voices & Stories"
          title={
            <>
              What Parents Say About <em>Lakshaya</em>
            </>
          }
          intro="Genuine experiences from parents who trust us with their children’s formative school years."
          action={
            <div className="lis-pentagon-controls">
              <button type="button" className="lis-arrow-btn light" onClick={show.prev} aria-label="Previous testimonial">
                <ChevronLeft size={18} />
              </button>
              <button type="button" className="lis-arrow-btn light" onClick={show.next} aria-label="Next testimonial">
                <ChevronRight size={18} />
              </button>
            </div>
          }
        />

        <div className="lis-testimonials-viewport" {...show.pauseProps}>
          <div className="lis-testimonials-track" ref={trackRef} onScroll={onScroll} tabIndex={0} aria-label="Testimonials, scroll horizontally">
            {TESTIMONIALS.map((t, idx) => (
              <article
                key={t.id}
                className={`lis-test-card${idx === show.index ? ' highlighted' : ''}`}
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${TESTIMONIALS.length}`}
              >
                <div className="lis-test-top">
                  <div className="lis-test-stars" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }, (_, i) => (
                      <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
                    ))}
                  </div>
                  <Quote size={24} className="lis-test-quote-icon" aria-hidden="true" />
                </div>

                <h4 className="lis-test-highlight">“{t.highlight}”</h4>
                <p className="lis-test-quote">{t.quote}</p>

                <div className="lis-test-author">
                  <div className="lis-author-avatar" aria-hidden="true">
                    {t.parentName.charAt(0)}
                  </div>
                  <div className="lis-author-info">
                    <strong>{t.parentName}</strong>
                    <span>
                      {t.parentRole} • <em>{t.childGrade}</em>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="lis-testimonials-footer">
            <div className="lis-test-dots" role="group" aria-label="Choose testimonial">
              {TESTIMONIALS.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  className={idx === show.index ? 'active' : ''}
                  onClick={() => show.go(idx)}
                  aria-label={`Show testimonial from ${t.parentName}`}
                  aria-current={idx === show.index}
                >
                  {idx === show.index && show.autoplayEnabled && <span key={show.index} {...show.progressProps} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
