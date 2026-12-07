import { useState, useEffect } from 'react';
import { MessageSquare, Phone, ArrowUp, Calendar } from 'lucide-react';
import { SCHOOL } from '../data/content';
import { useSiteUi } from './ui';

export function QuickFloatingDock() {
  const [showScroll, setShowScroll] = useState(false);
  const { openQuickEnquiry } = useSiteUi();

  useEffect(() => {
    const handleScroll = () => {
      setShowScroll(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const whatsappUrl = `https://wa.me/919099785000?text=${encodeURIComponent(
    'Hello Lakshaya Admissions, I would like to inquire about admissions for academic year 2027-28.'
  )}`;

  return (
    <div className="lis-floating-dock-container" aria-label="Quick contact and admissions actions">
      {/* Scroll to Top */}
      <button
        type="button"
        className={`lis-dock-action-btn to-top${showScroll ? ' visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll back to top"
      >
        <ArrowUp size={18} />
      </button>

      {/* WhatsApp Quick Chat */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="lis-dock-action-btn whatsapp"
        aria-label="Chat directly on WhatsApp"
        title="Chat with Admissions on WhatsApp"
      >
        <MessageSquare size={20} />
        <span className="lis-dock-tooltip">WhatsApp Us</span>
      </a>

      {/* Phone Call Quick */}
      <a
        href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`}
        className="lis-dock-action-btn phone"
        aria-label={`Call Admissions at ${SCHOOL.phones[0]}`}
        title={`Call ${SCHOOL.phones[0]}`}
      >
        <Phone size={18} />
        <span className="lis-dock-tooltip">Call Admissions</span>
      </a>

      {/* Sticky Admissions Enquiry Pill */}
      <button
        type="button"
        className="lis-floating-enquire-pill"
        onClick={() => openQuickEnquiry?.()}
        aria-label="Open Admissions 2027-28 Quick Inquiry"
      >
        <span className="lis-fep-glow" />
        <Calendar size={16} />
        <span className="lis-fep-text">
          <strong>Enquire Now</strong>
          <small>Admissions 2027-28</small>
        </span>
      </button>
    </div>
  );
}
