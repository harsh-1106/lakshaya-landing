import { useState, type ReactNode } from 'react';
import { Link } from '../router';
import { DISCLOSURE_DOCS, SCHOOL } from '../data/content';

const tel = () => `tel:${SCHOOL.phones[0].replace(/\s/g, '')}`;

/** Questions parents ask — answers taken from the school's admission and policy pages. */
export function ParentFaq() {
  const fee = DISCLOSURE_DOCS.find((d) => d.title === 'Fee Structure');
  const FAQS: { q: string; a: ReactNode }[] = [
    { q: 'Which board and classes does the school have?', a: <>Lakshaya follows the CBSE board, from Nursery to Grade 11, with Science and Commerce streams in the senior years.</> },
    { q: 'How old should my child be?', a: <>Nursery 3 years+, Junior KG 4 years+, Senior KG 5 years+ and Grade 1 6 years+ (and so on for higher classes). See the age eligibility table on this page.</> },
    {
      q: 'How do I apply?',
      a: (
        <>
          Fill the application form — <Link to="/admissions/inquiry">online</Link> or from the school office — and submit it at the school office. Once admission is confirmed, you submit the Student Health Form and the required documents.
        </>
      ),
    },
    { q: 'Is there an entrance test or interview?', a: <>No. There is no formal test or interview for your child.</> },
    { q: 'Can we see the school first?', a: <>Yes, please do. <Link to="/admissions/visit">Book a campus visit</Link> online and you will get a confirmation by email.</> },
    { q: 'Is there school transport?', a: <>Yes. Buses and vans run on fixed routes, subject to seats being available, and transport is optional. See the <Link to="/policies/transport">transport rules</Link>.</> },
    {
      q: 'What are the fees?',
      a: (
        <>
          {fee ? (
            <>
              See the{' '}
              <a href={fee.href} target="_blank" rel="noopener">
                fee structure (PDF)
              </a>
              , or call{' '}
            </>
          ) : (
            'Call '
          )}
          <a href={tel()}>{SCHOOL.phones[0]}</a> for current details.
        </>
      ),
    },
  ];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="hx-faq-wrap">
      <div data-reveal>
        <span className="eyebrow">Questions parents ask</span>
        <h2 style={{ marginTop: 12 }}>Good to know</h2>
      </div>
      <div className="hx-faq" data-reveal style={{ marginTop: 28 }}>
        {FAQS.map((f, n) => {
          const isOpen = open === n;
          return (
            <div key={f.q} className={`hx-faq-item${isOpen ? ' open' : ''}`}>
              <h3>
                <button type="button" id={`fq-${n}`} aria-expanded={isOpen} aria-controls={`fa-${n}`} onClick={() => setOpen(isOpen ? null : n)}>
                  {f.q}
                  <span className="hx-faq-icon" aria-hidden="true" />
                </button>
              </h3>
              <div id={`fa-${n}`} role="region" aria-labelledby={`fq-${n}`} className="hx-faq-a">
                <div>
                  <p>{f.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
