import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, CalendarCheck, ChevronDown, LogIn, Mail, Menu, Phone, X } from 'lucide-react';
import { Link, usePath } from '../router';
import { useHeroState } from './heroTint';
import { LOGINS, NAV, SCHOOL, type NavGroup, type NavItem } from '../data/content';

const isActive = (group: NavGroup, path: string) =>
  group.to === path || (group.items ?? []).some((i) => i.to === path || (i.to.length > 1 && path.startsWith(i.to + '/')));

const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;

/** A link that works for both site pages and the separate portals app. */
function ItemLink({ item, onClick, tabIndex, className, style }: { item: NavItem; onClick?: () => void; tabIndex?: number; className?: string; style?: CSSProperties }) {
  const body = (
    <>
      <strong>
        {item.label}
        {item.to.startsWith('http') && <ArrowUpRight size={14} aria-hidden="true" />}
      </strong>
      {item.blurb && <span>{item.blurb}</span>}
    </>
  );
  return item.to.startsWith('http') ? (
    <a href={item.to} onClick={onClick} tabIndex={tabIndex} className={className} style={style}>
      {body}
    </a>
  ) : (
    <Link to={item.to} onClick={onClick} tabIndex={tabIndex} className={className} style={style}>
      {body}
    </Link>
  );
}

/** One slim line above the header: the single most useful message for a parent. */
function NoticeBar() {
  return (
    <div className="pl-notice">
      <div className="wrap pl-notice-inner">
        <p>
          <span className="pl-notice-dot" aria-hidden="true" />
          {/* On phones the bar shrinks to one line: the parts marked pl-notice-wide are dropped (responsive.css). */}
          <span>
            Admissions open<span className="pl-notice-wide"> for</span> {SCHOOL.admissionsYear}
            <span className="pl-notice-wide"> · Nursery to Grade 11 (CBSE)</span>
          </span>
          <Link to="/admissions/visit">
            Book a<span className="pl-notice-wide"> campus</span> visit <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </p>
        <a href={tel(SCHOOL.phones[0])} className="pl-notice-phone" aria-label={`Call the school on ${SCHOOL.phones[0]}`}>
          <Phone size={14} aria-hidden="true" /> <span className="pl-notice-num">{SCHOOL.phones[0]}</span>
        </a>
      </div>
    </div>
  );
}

/** Hover/click dropdowns. Closes on route change, Escape, or focus leaving. */
function useDropdown(path: string) {
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<number>(0);
  useEffect(() => setOpen(null), [path]);
  return {
    open,
    setOpen,
    enter: (label: string) => {
      window.clearTimeout(timer.current);
      setOpen(label);
    },
    leave: () => {
      timer.current = window.setTimeout(() => setOpen(null), 140);
    },
  };
}

type Glow = { x: number; y: number; w: number; h: number };

/**
 * A pill that glides behind the menu item under the pointer (or the open one, or the current
 * section). Measured against the header row, because the mega-menus position against it too.
 */
function useNavGlow(target: string | null) {
  const navRef = useRef<HTMLElement>(null);
  const [glow, setGlow] = useState<Glow | null>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const row = nav.closest('.wrap');
      const el = target ? nav.querySelector<HTMLElement>(`[data-nav="${target}"] .nav-trigger`) : null;
      if (!row || !el) return setGlow(null);
      const a = el.getBoundingClientRect();
      const b = row.getBoundingClientRect();
      setGlow({ x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [target]);
  return { navRef, glow };
}

function DesktopNav({ path }: { path: string }) {
  const dd = useDropdown(path);
  const [hover, setHover] = useState<string | null>(null);
  const current = NAV.find((g) => isActive(g, path))?.label ?? null;
  const { navRef, glow } = useNavGlow(hover ?? dd.open ?? current);
  return (
    <nav className="nav" aria-label="Main" ref={navRef} onMouseLeave={() => setHover(null)}>
      <span
        className={`nav-glow${glow ? ' on' : ''}`}
        aria-hidden="true"
        style={glow ? { transform: `translate(${glow.x}px, ${glow.y}px)`, width: glow.w, height: glow.h } : undefined}
      />
      {NAV.map((g) => {
        const active = isActive(g, path);
        const lit = (hover ?? dd.open ?? current) === g.label;
        if (!g.items) {
          return (
            <div className={`nav-item${lit ? ' lit' : ''}`} key={g.label} data-nav={g.label} onMouseEnter={() => setHover(g.label)} onFocus={() => setHover(g.label)}>
              <Link to={g.to} className={`nav-trigger${active ? ' active' : ''}`} aria-current={g.to === path ? 'page' : undefined}>
                {g.label}
              </Link>
            </div>
          );
        }
        const isOpen = dd.open === g.label;
        return (
          <div
            key={g.label}
            data-nav={g.label}
            className={`nav-item${isOpen ? ' open' : ''}${lit ? ' lit' : ''}`}
            onMouseEnter={() => {
              setHover(g.label);
              dd.enter(g.label);
            }}
            onFocus={() => setHover(g.label)}
            onMouseLeave={dd.leave}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && dd.setOpen(null)}
            onKeyDown={(e) => e.key === 'Escape' && dd.setOpen(null)}
          >
            <button type="button" className={`nav-trigger${active ? ' active' : ''}`} aria-expanded={isOpen} onClick={() => dd.setOpen(isOpen ? null : g.label)}>
              {g.label} <ChevronDown aria-hidden="true" />
            </button>
            <div className="mega pl-mega mx">
              {g.image && (
                <Link to={g.to} className="mx-feature" tabIndex={isOpen ? 0 : -1}>
                  <img src={g.image} alt="" loading="lazy" />
                  <span className="mx-feature-body">
                    <small>{g.label}</small>
                    <strong>{g.intro}</strong>
                    <em>
                      Explore <ArrowRight size={14} aria-hidden="true" />
                    </em>
                  </span>
                </Link>
              )}
              <div className="mx-links">
                {g.items.map((item, n) => (
                  <ItemLink key={item.to} item={item} tabIndex={isOpen ? 0 : -1} className={`${item.to === path ? 'active' : ''}`} style={{ ['--n' as string]: n }} />
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}

function LoginMenu({ path }: { path: string }) {
  const dd = useDropdown(path);
  const isOpen = dd.open === 'login';
  return (
    <div
      className={`nav-item pl-login${isOpen ? ' open' : ''}`}
      onMouseEnter={() => dd.enter('login')}
      onMouseLeave={dd.leave}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && dd.setOpen(null)}
      onKeyDown={(e) => e.key === 'Escape' && dd.setOpen(null)}
    >
      <button type="button" className="pl-login-btn" aria-expanded={isOpen} onClick={() => dd.setOpen(isOpen ? null : 'login')}>
        <LogIn size={16} aria-hidden="true" /> Log in
      </button>
      <div className="mega pl-mega pl-login-menu">
        {LOGINS.map((item) => (
          <ItemLink key={item.label} item={item} tabIndex={isOpen ? 0 : -1} />
        ))}
      </div>
    </div>
  );
}

function Drawer({ path, onClose }: { path: string; onClose: () => void }) {
  const current = NAV.find((g) => isActive(g, path))?.label ?? null;
  const [open, setOpen] = useState<string | null>(current);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', esc);
    };
  }, [onClose]);

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="drawer-head">
          <Link to="/" className="brand" onClick={onClose}>
            <img src="/brand/crest.png" alt="" width={40} height={38} style={{ width: 40 }} />
            <span className="brand-text">
              <strong>LAKSHAYA</strong>
              <span>International School</span>
            </span>
          </Link>
          <button type="button" className="burger" style={{ display: 'grid' }} onClick={onClose} aria-label="Close menu" autoFocus>
            <X />
          </button>
        </div>
        <div className="drawer-body">
          <div className="pl-drawer-ctas">
            <Link to="/admissions/inquiry" className="pm-btn gold" onClick={onClose}>
              Apply now
            </Link>
            <Link to="/admissions/visit" className="pm-btn outline" onClick={onClose}>
              <CalendarCheck /> Book a visit
            </Link>
          </div>
          {NAV.map((g) =>
            g.items ? (
              <div key={g.label} className={`drawer-group${open === g.label ? ' open' : ''}`}>
                <button type="button" aria-expanded={open === g.label} onClick={() => setOpen(open === g.label ? null : g.label)}>
                  {g.label} <ChevronDown />
                </button>
                {open === g.label && (
                  <div className="drawer-sub">
                    {g.items.map((i) =>
                      i.to.startsWith('http') ? (
                        <a key={i.to} href={i.to} onClick={onClose}>
                          {i.label}
                        </a>
                      ) : (
                        <Link key={i.to} to={i.to} onClick={onClose} className={i.to === path ? 'active' : undefined}>
                          {i.label}
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div key={g.label} className="drawer-group">
                <Link to={g.to} onClick={onClose}>
                  {g.label}
                </Link>
              </div>
            ),
          )}
          <div className={`drawer-group${open === 'login' ? ' open' : ''}`}>
            <button type="button" aria-expanded={open === 'login'} onClick={() => setOpen(open === 'login' ? null : 'login')}>
              Log in <ChevronDown />
            </button>
            {open === 'login' && (
              <div className="drawer-sub">
                {LOGINS.map((i) =>
                  i.to.startsWith('http') ? (
                    <a key={i.label} href={i.to} onClick={onClose}>
                      {i.label}
                    </a>
                  ) : (
                    <Link key={i.label} to={i.to} onClick={onClose}>
                      {i.label}
                    </Link>
                  ),
                )}
              </div>
            )}
          </div>
        </div>
        <div className="drawer-foot">
          <div className="drawer-contact">
            <a href={tel(SCHOOL.phones[0])}>
              <Phone size={16} /> {SCHOOL.phones[0]}
            </a>
            <a href={`mailto:${SCHOOL.email}`}>
              <Mail size={16} /> {SCHOOL.email}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

export function Header() {
  const path = usePath();
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const hero = useHeroState();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setDrawer(false), [path]);

  return (
    <>
      <NoticeBar />
      <header className={`header${scrolled ? ' scrolled' : ''}${hero ? ' is-tinted' : ''}${hero && !scrolled ? ' is-overlay' : ''}`}>
        <div className="wrap">
          <Link to="/" className="brand" aria-label="Lakshaya International School — home">
            <img className="brand-crest" src="/brand/crest-sticker.png" alt="" width={324} height={298} />
            <span className="brand-text">
              <strong>LAKSHAYA</strong>
              <span>International School</span>
            </span>
          </Link>
          <DesktopNav path={path} />
          <div className="pl-header-actions">
            <LoginMenu path={path} />
            <Link to="/admissions/inquiry" className="btn red sm header-cta">
              Apply now <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <button type="button" className="burger" onClick={() => setDrawer(true)} aria-label="Open menu" aria-expanded={drawer}>
            <Menu />
          </button>
        </div>
      </header>
      {drawer && <Drawer path={path} onClose={() => setDrawer(false)} />}
    </>
  );
}
