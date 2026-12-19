import { useCallback, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { BadgeCheck, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Link } from '../router';
import { ApiError, onAuthChange } from '../../services/api';
import { auth, type Me } from '../../services/schoolApi';

// Used by every alumni page: section menu, page frame, login session.

export const ALUMNI_NAV = [
  { label: 'Overview', to: '/alumni' },
  { label: 'Directory', to: '/alumni/directory' },
  { label: 'Events', to: '/alumni/events' },
  { label: 'News', to: '/alumni/news' },
  { label: 'Give back', to: '/alumni/give-back' },
  { label: 'My profile', to: '/alumni/profile' },
  { label: 'Register', to: '/alumni/register' },
  { label: 'Log in', to: '/alumni/login' },
];

export const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');

export function Shell({ path, title, heading, lead, children }: { path: string; title: string; heading?: ReactElement; lead: string; children: ReactNode }) {
  return (
    <PageShell group="Alumni" title={title} heading={heading} lead={lead} siblings={ALUMNI_NAV} path={path} noCta>
      {children}
    </PageShell>
  );
}

// ---------- Alumni session (restored from the refresh cookie after a reload) ----------

type SessionState = { status: 'loading' } | { status: 'out' } | { status: 'in'; me: Me };

export function useAlumniSession() {
  const [s, setS] = useState<SessionState>({ status: 'loading' });
  useEffect(() => {
    let live = true;
    auth.restore('alumni').then((me) => live && setS(me ? { status: 'in', me } : { status: 'out' }));
    const off = onAuthChange((aud, signedIn) => {
      if (aud === 'alumni' && !signedIn) setS({ status: 'out' });
    });
    return () => {
      live = false;
      off();
    };
  }, []);
  const logout = useCallback(async () => {
    await auth.logout('alumni');
    setS({ status: 'out' });
  }, []);
  return { session: s, logout };
}

/** Shown on members-only pages when nobody is logged in. */
export function MembersOnly({ what }: { what: string }) {
  return (
    <div className="card navy" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', padding: 'clamp(24px,4vw,40px)' }}>
      <div style={{ maxWidth: 620 }}>
        <span className="eyebrow light">
          <ShieldCheck size={14} /> Alumni only
        </span>
        <h3 style={{ marginTop: 10, fontSize: 'clamp(1.3rem,2.4vw,1.7rem)' }}>Log in to see {what}.</h3>
        <p style={{ marginTop: 8 }}>This part is only for alumni approved by the school, to keep everyone&apos;s details private.</p>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/alumni/login" className="btn gold">
          <LogIn /> Log in
        </Link>
        <Link to="/alumni/register" className="btn ghost-light">
          Register
        </Link>
      </div>
    </div>
  );
}

export function SignedInBar({ me, onLogout }: { me: Me; onLogout: () => void }) {
  return (
    <div className="alert info" style={{ marginBottom: 24, justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <span>
        <BadgeCheck /> Logged in as <strong>{me.name}</strong>
        {me.batchYear ? ` · Batch ${me.batchYear}` : ''}
      </span>
      <button type="button" className="btn ghost sm" onClick={onLogout}>
        <LogOut /> Log out
      </button>
    </div>
  );
}
