import { useState } from 'react';
import { Phone, MessageSquare, ArrowRight, X, Calendar, Sparkles, Layers } from 'lucide-react';
import { SCHOOL } from '../data/content';
import { Link } from '../router';
import { useSiteUi } from './ui';
import { RESULTS_URL, ADMIN_URL } from '../portal';

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const { openQuickEnquiry } = useSiteUi();

  if (dismissed) return null;

  const whatsappUrl = `https://wa.me/919099785000?text=${encodeURIComponent(
    'Hello Lakshaya International School admissions team, I would like to inquire about admissions for academic year 2026-27.'
  )}`;

  return (
    <aside className="lis-topbar" aria-label="School announcements and portals">
      <div className="lis-topbar-inner wrap">
        {/* Left: Live notification badge & text */}
        <div className="lis-topbar-alert">
          <span className="lis-pulse-badge">
            <span className="lis-pulse-dot" />
            <Sparkles size={12} className="lis-pulse-icon" />
            <strong className="lis-pulse-label">ADMISSIONS 2026-27</strong>
          </span>
          <p className="lis-topbar-text">
            <span>Admissions open for <strong>Pre-Primary to Grade 11 CBSE</strong>.</span>
          </p>
        </div>

        {/* Center: Quick Portals Switcher (All in One Link!) */}
        <div className="lis-topbar-portals">
          <span className="lis-topbar-portals-label">
            <Layers size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
            Portals:
          </span>
          <Link to="/alumni" className="lis-portal-pill">🎓 Alumni</Link>
          <a href={RESULTS_URL} className="lis-portal-pill">🏆 Results</a>
          <a href={ADMIN_URL} className="lis-portal-pill">⚙️ Admin</a>
          <a href="/docs" target="_blank" rel="noopener noreferrer" className="lis-portal-pill">📘 API Docs</a>
        </div>

        {/* Right: Quick actions & contact */}
        <div className="lis-topbar-actions">
          <button
            type="button"
            className="lis-topbar-cta"
            onClick={() => openQuickEnquiry?.()}
          >
            <Calendar size={13} />
            <span>Book Tour</span>
            <ArrowRight size={12} />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lis-topbar-link lis-whatsapp"
            aria-label="Chat on WhatsApp"
            title="Chat with Admissions on WhatsApp"
          >
            <MessageSquare size={13} />
            <span className="lis-topbar-desktop-only">WhatsApp</span>
          </a>

          <a
            href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`}
            className="lis-topbar-link lis-phone"
            aria-label={`Call admissions at ${SCHOOL.phones[0]}`}
          >
            <Phone size={13} />
            <span>{SCHOOL.phones[0]}</span>
          </a>

          <button
            type="button"
            className="lis-topbar-close"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss banner"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
