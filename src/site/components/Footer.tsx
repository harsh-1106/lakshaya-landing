import { useState, type FormEvent } from 'react';
import { CircleAlert, Check, Send } from 'lucide-react';
import { Link } from '../router';
import { NAV, SCHOOL } from '../data/content';
import { subscribeNewsletter } from '../api';
import { SocialLinks } from './SocialIcons';
import { useFooterLinks } from '../siteInfo';
import { RESULTS_URL, ADMIN_URL } from '../portal';

function Newsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState('busy');
    try {
      await subscribeNewsletter(email.trim());
      setState('ok');
      setEmail('');
    } catch {
      setState('err');
    }
  };

  return (
    <div>
      <h4>Newsletter</h4>
      <p>Subscribe to our newsletter — get academic updates and stay tuned.</p>
      <form className="newsletter" onSubmit={submit}>
        <label htmlFor="nl-email" className="visually-hidden">
          Email address
        </label>
        <input id="nl-email" type="email" required className="input" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" className="btn gold sm" disabled={state === 'busy'} aria-label="Subscribe">
          <Send />
        </button>
      </form>
      <p role="status" style={{ marginTop: 10, fontSize: '0.82rem', display: 'flex', gap: 6, alignItems: 'center' }}>
        {state === 'ok' && (
          <>
            <Check size={16} color="var(--gold)" /> Thank you — you are subscribed.
          </>
        )}
        {state === 'err' && (
          <>
            <CircleAlert size={16} color="var(--gold)" /> Could not subscribe right now. Please write to {SCHOOL.email}.
          </>
        )}
      </p>
      <div className="award">
        <img src="/media/clubs/awordimg.webp" alt="Worldwide Achievers" width={200} height={81} loading="lazy" />
        <div>
          <small>Award</small>
          <span>{SCHOOL.award}</span>
        </div>
      </div>
    </div>
  );
}

export function Footer() {
  const explore = NAV.filter((g) => g.label !== 'Contact');
  const extra = useFooterLinks();
  return (
    <footer className="footer">
      <div className="footer-bar" />
      <div className="wrap footer-top">
        <div className="footer-brand">
          <img src="/brand/crest-reversed.png" alt="Lakshaya International School crest" width={298} height={285} loading="lazy" />
          <span className="deva">{SCHOOL.mottoSanskrit}</span>
          <p>{SCHOOL.mottoEnglish}.</p>
          <address style={{ fontStyle: 'normal', marginTop: 18, lineHeight: 1.7 }}>
            {SCHOOL.name}
            <br />
            {SCHOOL.addressLines.join(', ')}
          </address>
          <p className="pl-footer-contact">
            {SCHOOL.phones.map((p) => (
              <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>
                {p}
              </a>
            ))}
            <a href={`mailto:${SCHOOL.email}`}>{SCHOOL.email}</a>
          </p>
          <div className="socials">
            <SocialLinks />
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            {explore.map((g) => (
              <li key={g.label}>
                <Link to={g.to}>{g.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>For parents</h4>
          <ul>
            <li>
              <Link to="/admissions/inquiry">Apply online</Link>
            </li>
            <li>
              <Link to="/admissions/visit">Book a campus visit</Link>
            </li>
            <li>
              <a href={RESULTS_URL}>Results &amp; report cards</a>
            </li>
            <li>
              <Link to="/school-life">Calendar &amp; news</Link>
            </li>
            <li>
              <Link to="/updates/circulars">Circulars</Link>
            </li>
            <li>
              <Link to="/updates/food-menu">Food menu</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4>More</h4>
          <ul>
            <li>
              <Link to="/updates/careers">Careers</Link>
            </li>
            <li>
              <Link to="/alumni">Alumni</Link>
            </li>
            <li>
              <Link to="/policies/general">School policies</Link>
            </li>
            <li>
              <Link to="/updates/leaving-certificate">Leaving certificate</Link>
            </li>
            <li>
              <Link to="/contact">Contact &amp; map</Link>
            </li>
            {extra.map((l) => (
              <li key={l.label}>
                <Link to={l.url!} {...(l.openInNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Newsletter />
      </div>
      <div className="footer-bottom">
        <div className="wrap">
          <span>
            © {new Date().getFullYear()} {SCHOOL.name}. All rights reserved.
          </span>
          <nav aria-label="Footer">
            <Link to="/mandatory-public-disclosure">Mandatory Public Disclosure</Link>
            <a href={SCHOOL.brochure} target="_blank" rel="noopener">
              E-Brochure
            </a>
            <a href={ADMIN_URL}>Staff login</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
