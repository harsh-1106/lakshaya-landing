import { useEffect, useRef, useState } from 'react';
import { ArrowUp, MessageCircle, MessageSquare, Phone, Send, X } from 'lucide-react';
import { SCHOOL } from '../data/content';
import { usePath } from '../router';
import { useSiteUi } from './ui';

/**
 * One friendly "Need help?" button in the corner. Opening it shows the three ways to reach
 * the school: call, WhatsApp, or send an enquiry. A small back-to-top button appears after scrolling.
 */
export function QuickFloatingDock() {
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { openQuickEnquiry } = useSiteUi();
  const ref = useRef<HTMLDivElement | null>(null);
  const path = usePath();

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', off);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', off);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const whatsapp = `https://wa.me/${(SCHOOL.whatsapp || SCHOOL.phones[0]).replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hello Lakshaya, I would like to know more about admissions for ${SCHOOL.admissionsYear}.`,
  )}`;

  return (
    <div className="pl-help" ref={ref}>
      <button
        type="button"
        className={`pl-help-top${showTop ? ' show' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
      >
        <ArrowUp size={18} />
      </button>

      {open && (
        <div className="pl-help-panel" role="dialog" aria-label="Contact the school">
          <strong>How can we help?</strong>
          <a href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`} className="pl-help-opt">
            <span style={{ background: '#1E4FA1' }}>
              <Phone size={18} />
            </span>
            <span>
              Call the school
              <small>{SCHOOL.phones[0]}</small>
            </span>
          </a>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="pl-help-opt">
            <span style={{ background: '#25a244' }}>
              <MessageSquare size={18} />
            </span>
            <span>
              Chat on WhatsApp
              <small>Message the admissions team</small>
            </span>
          </a>
          <button
            type="button"
            className="pl-help-opt"
            onClick={() => {
              setOpen(false);
              openQuickEnquiry?.();
            }}
          >
            <span style={{ background: '#D7271E' }}>
              <Send size={18} />
            </span>
            <span>
              Send an enquiry
              <small>We&apos;ll get back to you</small>
            </span>
          </button>
        </div>
      )}

      <button type="button" className={`pl-help-btn${open ? ' open' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close help' : 'Need help? Contact the school'}>
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        <span>{open ? 'Close' : 'Need help?'}</span>
      </button>
    </div>
  );
}
