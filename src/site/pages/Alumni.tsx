import { useCallback, useEffect, useState, type FormEvent, type ReactElement, type ReactNode } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  ClipboardPen,
  GraduationCap,
  HandHeart,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  MailCheck,
  MapPin,
  Mic,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { Dialog } from '../components/Overlay';
import { Arrow, Avatar, EmptyState } from '../components/ui';
import { Link, navigate } from '../router';
import { LinkedinIcon } from '../components/SocialIcons';
import { HOUSES, SCHOOL } from '../data/content';
import { ApiError, onAuthChange } from '../../services/api';
import { alumniApi, auth, publicApi, type AlumniEvent, type DirectoryEntry, type Me, type Story } from '../../services/schoolApi';

// The alumni network runs on lakshya-backend: alumni register, confirm their email with a code,
// the school approves them, then they log in to see the directory and register for events.

export const ALUMNI_NAV = [
  { label: 'Overview', to: '/alumni' },
  { label: 'Directory', to: '/alumni/directory' },
  { label: 'Events', to: '/alumni/events' },
  { label: 'Register', to: '/alumni/register' },
  { label: 'Log in', to: '/alumni/login' },
];

const FIRST_BATCH = 2015;
const THIS_YEAR = new Date().getFullYear();
const BATCHES = Array.from({ length: THIS_YEAR - FIRST_BATCH + 1 }, (_, i) => THIS_YEAR - i);
const CLASSES = ['Nursery', 'Junior KG', 'Senior KG', ...Array.from({ length: 12 }, (_, i) => `Grade ${i + 1}`)];

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });

const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');

function Shell({ path, title, heading, lead, children }: { path: string; title: string; heading?: ReactElement; lead: string; children: ReactNode }) {
  return (
    <PageShell group="Alumni" title={title} heading={heading} lead={lead} siblings={ALUMNI_NAV} path={path} noCta>
      {children}
    </PageShell>
  );
}

// ---------- Alumni session (restored from the refresh cookie after a reload) ----------

type SessionState = { status: 'loading' } | { status: 'out' } | { status: 'in'; me: Me };

function useAlumniSession() {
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
function MembersOnly({ what }: { what: string }) {
  return (
    <div className="card navy" style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', padding: 'clamp(24px,4vw,40px)' }}>
      <div style={{ maxWidth: 620 }}>
        <span className="eyebrow light">
          <ShieldCheck size={14} /> Alumni only
        </span>
        <h3 style={{ marginTop: 10, fontSize: 'clamp(1.3rem,2.4vw,1.7rem)' }}>Log in to see {what}.</h3>
        <p style={{ marginTop: 8 }}>The {what} are visible only to alumni approved by the school, to keep everyone&apos;s details private.</p>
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

function SignedInBar({ me, onLogout }: { me: Me; onLogout: () => void }) {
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

// ---------- Overview ----------

function Overview() {
  const [stories, setStories] = useState<Story[]>([]);
  useEffect(() => {
    publicApi.alumniStories().then(setStories).catch(() => setStories([]));
  }, []);

  return (
    <Shell
      path="/alumni"
      title="Alumni"
      heading={
        <>
          Where Lakshaya roots flourish <span style={{ color: 'var(--gold)' }}>across the globe.</span>
        </>
      }
      lead="The official alumni network of Lakshaya International School, Ahmedabad — for every student who once walked our campus, from Nursery to Grade 12."
    >
      <div className="stack" style={{ ['--gap' as string]: 'clamp(64px,8vw,104px)' }}>
        <div className="card navy" data-reveal style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', padding: 'clamp(24px,4vw,40px)' }}>
          <div style={{ maxWidth: 620 }}>
            <span className="eyebrow light">Now open</span>
            <h3 style={{ marginTop: 10, fontSize: 'clamp(1.3rem,2.4vw,1.7rem)' }}>Join the network, or log in to find your batchmates.</h3>
            <p style={{ marginTop: 8 }}>Register once, confirm your email, and the school approves you — then the directory and alumni events open up.</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/alumni/register" className="btn gold">
              Register as alumni <Arrow />
            </Link>
            <Link to="/alumni/login" className="btn ghost-light">
              <LogIn /> Log in
            </Link>
          </div>
        </div>

        <section>
          <div className="section-head" data-reveal>
            <div>
              <span className="eyebrow">How it works</span>
              <h2>One school. One network. Verified by us.</h2>
              <p className="lead">This network belongs to Lakshaya alone — every member is approved by the school office before they can see or be seen in the directory.</p>
            </div>
          </div>
          <div className="grid grid-4">
            {[
              { icon: ClipboardPen, title: 'Register', text: 'Tell us the year you left, your last class and what you are doing now.' },
              { icon: MailCheck, title: 'Confirm your email', text: 'We email you a 6-digit code. Enter it to confirm the address is yours.' },
              { icon: ShieldCheck, title: 'School approves', text: 'The school office checks you studied at Lakshaya, then emails you.' },
              { icon: Users, title: 'Stay connected', text: 'Log in to find batchmates, join reunions and give back to students.' },
            ].map((s, i) => (
              <article key={s.title} className={`card hover${i === 2 ? ' navy' : ''}`} data-reveal style={{ ['--d' as string]: `${i * 80}ms` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="icon-badge">
                    <s.icon />
                  </span>
                  <span className="display" style={{ fontSize: '2rem', fontWeight: 800, opacity: 0.15 }}>
                    0{i + 1}
                  </span>
                </div>
                <h3 style={{ marginTop: 18 }}>{s.title}</h3>
                <p style={{ marginTop: 8 }}>{s.text}</p>
              </article>
            ))}
          </div>
        </section>

        {stories.length > 0 && (
          <section>
            <div className="section-head" data-reveal>
              <div>
                <span className="eyebrow">Alumni stories</span>
                <h2>Lakshayans making their mark</h2>
              </div>
            </div>
            <div className="grid grid-3">
              {stories.slice(0, 6).map((s, i) => (
                <article key={s.id} className="card hover" data-reveal style={{ ['--d' as string]: `${i * 60}ms` }}>
                  {s.image && <img src={s.image} alt="" style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 12, marginBottom: 14 }} />}
                  <h3 style={{ fontSize: '1.1rem' }}>{s.title}</h3>
                  {s.alumni?.name && (
                    <p className="muted" style={{ marginTop: 6 }}>
                      {s.alumni.name}
                      {s.alumni.batchYear ? ` · Batch ${s.alumni.batchYear}` : ''}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="split" style={{ alignItems: 'start' }}>
          <div data-reveal>
            <span className="eyebrow">Give back</span>
            <h2 style={{ marginTop: 14 }}>Help the next Lakshayans aim high</h2>
            <span className="rule" />
            <p className="lead" style={{ marginTop: 22 }}>
              Our motto — <span className="deva" lang="sa">{SCHOOL.mottoSanskrit}</span>, knowledge is the supreme goal — does not end at the school gate.
            </p>
          </div>
          <div className="grid grid-2" data-reveal style={{ ['--d' as string]: '120ms' }}>
            {[
              { icon: HandHeart, title: 'Mentor students', text: 'Guide senior students on streams, careers and higher studies.' },
              { icon: Mic, title: 'Career talks', text: 'Share your journey with students at school events.' },
              { icon: CalendarDays, title: 'Reunions', text: 'Come home to campus for alumni meets and homecomings.' },
              { icon: GraduationCap, title: 'Your story', text: 'Inspire your juniors with what you have achieved since.' },
            ].map((w, i) => (
              <div key={w.title} className={`card${i === 0 ? ' red' : ''}`}>
                <span className="icon-badge">
                  <w.icon />
                </span>
                <h4 style={{ marginTop: 14 }}>{w.title}</h4>
                <p style={{ marginTop: 6, fontSize: '0.95rem' }}>{w.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="section-head" data-reveal>
            <div>
              <span className="eyebrow">Our houses</span>
              <h2>Once a house, always a house</h2>
            </div>
          </div>
          <div className="grid grid-4">
            {HOUSES.map((h, i) => (
              <div key={h.name} className="card hover house" style={{ ['--house' as string]: h.hex, ['--d' as string]: `${i * 60}ms` }} data-reveal>
                <span className="house-dot">{h.colour}</span>
                <h3>{h.name}</h3>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Shell>
  );
}

// ---------- Log in ----------

function Login() {
  const { session, logout } = useAlumniSession();
  const [f, setF] = useState({ email: '', password: '' });
  const [state, setState] = useState<{ busy: boolean; error?: string }>({ busy: false });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(f.email) || !f.password) {
      setState({ busy: false, error: 'Enter your email and password.' });
      return;
    }
    setState({ busy: true });
    try {
      const r = await auth.alumniLogin(f.email.trim().toLowerCase(), f.password);
      if (r.signedIn) navigate('/alumni/directory');
      else setState({ busy: false, error: 'Please check your email for a login code.' });
    } catch (err) {
      setState({ busy: false, error: errText(err) });
    }
  };

  return (
    <Shell path="/alumni/login" title="Alumni Log in" lead="For alumni approved by the school.">
      <div className="two-col">
        {session.status === 'in' ? (
          <div className="card" style={{ padding: 'clamp(22px,4vw,44px)' }}>
            <h3>You are logged in, {session.me.name.split(' ')[0]}.</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
              <Link to="/alumni/directory" className="btn red">
                Open the directory <Arrow />
              </Link>
              <Link to="/alumni/events" className="btn ghost">
                Alumni events
              </Link>
              <button type="button" className="btn ghost" onClick={logout}>
                <LogOut /> Log out
              </button>
            </div>
          </div>
        ) : (
          <form className="card" onSubmit={submit} noValidate style={{ padding: 'clamp(22px,4vw,44px)' }}>
            <h3>Log in</h3>
            <div className="form-grid" style={{ marginTop: 20 }}>
              <div className="field full">
                <label htmlFor="al-email">Email</label>
                <input id="al-email" type="email" autoComplete="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} data-autofocus />
              </div>
              <div className="field full">
                <label htmlFor="al-pass">Password</label>
                <input id="al-pass" type="password" autoComplete="current-password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
              </div>
            </div>
            {state.error && (
              <div className="alert bad" role="alert" style={{ marginTop: 18 }}>
                <CircleAlert /> <span>{state.error}</span>
              </div>
            )}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 20 }}>
              <button type="submit" className="btn red" disabled={state.busy}>
                <LogIn /> {state.busy ? 'Logging in…' : 'Log in'}
              </button>
              <Link to="/alumni/register" className="text-link">
                New here? Register <Arrow />
              </Link>
            </div>
          </form>
        )}
        <aside className="sticky-aside stack">
          <div className="card navy">
            <span className="icon-badge">
              <KeyRound />
            </span>
            <h4 style={{ marginTop: 14 }}>Can&apos;t log in?</h4>
            <p style={{ marginTop: 8, fontSize: '0.95rem' }}>
              You can log in once you have confirmed your email and the school has approved your registration. Questions? Write to{' '}
              <a href={`mailto:${SCHOOL.email}`} style={{ color: 'var(--gold)' }}>
                {SCHOOL.email}
              </a>
              .
            </p>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

// ---------- Directory (alumni only) ----------

function Directory() {
  const { session, logout } = useAlumniSession();
  const [rows, setRows] = useState<DirectoryEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [q, setQ] = useState('');
  const [batch, setBatch] = useState('');
  const [profession, setProfession] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [picked, setPicked] = useState<DirectoryEntry | null>(null);
  const signedIn = session.status === 'in';

  const load = useCallback(
    async (p: number, append: boolean) => {
      setBusy(true);
      setError('');
      try {
        const r = await alumniApi.directory({ page: p, q: q.trim() || undefined, batch: batch ? Number(batch) : undefined, profession: profession.trim() || undefined });
        setRows((prev) => (append ? [...prev, ...r.items] : r.items));
        setTotal(r.meta?.total ?? r.items.length);
        setTotalPages(r.meta?.totalPages ?? 1);
        setPage(p);
      } catch (e) {
        setError(errText(e));
      } finally {
        setBusy(false);
      }
    },
    [q, batch, profession],
  );

  // Reload when filters change (debounced for typing).
  useEffect(() => {
    if (!signedIn) return;
    const t = setTimeout(() => void load(1, false), 300);
    return () => clearTimeout(t);
  }, [signedIn, load]);

  return (
    <Shell path="/alumni/directory" title="Alumni Directory" lead="Find your batchmates. Only alumni approved by the school are listed.">
      {session.status === 'loading' && <p className="muted">Loading…</p>}
      {session.status === 'out' && <MembersOnly what="directory" />}
      {session.status === 'in' && (
        <div>
          <SignedInBar me={session.me} onLogout={logout} />
          <form className="toolbar" onSubmit={(e) => e.preventDefault()}>
            <div className="search">
              <Search aria-hidden="true" />
              <label htmlFor="al-q" className="visually-hidden">
                Search alumni
              </label>
              <input id="al-q" className="input" type="search" placeholder="Search by name, work or study" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <label htmlFor="al-batch" className="visually-hidden">
              Batch
            </label>
            <select id="al-batch" className="input" style={{ width: 'auto', borderRadius: 999 }} value={batch} onChange={(e) => setBatch(e.target.value)}>
              <option value="">All batches</option>
              {BATCHES.map((b) => (
                <option key={b} value={b}>
                  Batch {b}
                </option>
              ))}
            </select>
            <label htmlFor="al-prof" className="visually-hidden">
              Profession
            </label>
            <input id="al-prof" className="input" style={{ width: 200, borderRadius: 999 }} placeholder="Profession" value={profession} onChange={(e) => setProfession(e.target.value)} />
          </form>
          <p className="result-count" aria-live="polite" style={{ marginBottom: 16 }}>
            {busy && !rows.length ? 'Loading…' : `${total} alumni`}
          </p>
          {error && (
            <div className="alert bad" role="alert" style={{ marginBottom: 16 }}>
              <CircleAlert /> <span>{error}</span>
            </div>
          )}
          {rows.length ? (
            <>
              <div className="people">
                {rows.map((a, i) => (
                  <button key={a.id} type="button" className="person" onClick={() => setPicked(a)} aria-haspopup="dialog">
                    <Avatar name={a.name} i={i} />
                    <span>
                      <strong>{a.name}</strong>
                      <span>
                        Batch {a.batchYear}
                        {a.lastClass ? ` · ${a.lastClass}` : ''}
                      </span>
                      <span>{[a.profession, a.organization].filter(Boolean).join(' at ')}</span>
                      {a.city && <span className="chip">{a.city}</span>}
                    </span>
                  </button>
                ))}
              </div>
              {page < totalPages && (
                <div style={{ textAlign: 'center', marginTop: 24 }}>
                  <button type="button" className="btn ghost" disabled={busy} onClick={() => load(page + 1, true)}>
                    {busy ? 'Loading…' : 'Show more'}
                  </button>
                </div>
              )}
            </>
          ) : (
            !busy &&
            !error && (
              <EmptyState icon={Users} title={q || batch || profession ? 'No alumni match these filters' : 'The directory is just getting started'}>
                {q || batch || profession ? 'Try another batch or clear the search.' : 'Approved alumni who choose to be listed will appear here.'}
              </EmptyState>
            )
          )}
        </div>
      )}

      <Dialog open={!!picked} onClose={() => setPicked(null)} label="Alumni profile">
        {picked && (
          <div style={{ padding: 'clamp(24px,4vw,36px)' }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', paddingRight: 40 }}>
              <Avatar name={picked.name} i={rows.indexOf(picked)} />
              <div>
                <span className="eyebrow">
                  <BadgeCheck size={14} /> Approved alumni
                </span>
                <h3 style={{ marginTop: 6 }}>{picked.name}</h3>
              </div>
            </div>
            {picked.bio && (
              <blockquote className="quote" style={{ marginTop: 20, fontSize: '1rem' }}>
                {picked.bio}
              </blockquote>
            )}
            <dl className="dl" style={{ marginTop: 20 }}>
              {(
                [
                  ['Batch', String(picked.batchYear)],
                  ['Last class at Lakshaya', picked.lastClass],
                  ['Currently', [picked.profession, picked.organization].filter(Boolean).join(' at ')],
                  ['Based in', [picked.city, picked.country].filter(Boolean).join(', ')],
                  ['Achievements', picked.achievements],
                ] as const
              )
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
              {picked.linkedin && (
                <a className="btn sm" href={picked.linkedin} target="_blank" rel="noopener noreferrer">
                  <LinkedinIcon /> LinkedIn
                </a>
              )}
              {picked.email && (
                <a className="btn ghost sm" href={`mailto:${picked.email}`}>
                  <Mail /> {picked.email}
                </a>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </Shell>
  );
}

// ---------- Register (+ email code) ----------

type RegForm = {
  name: string;
  email: string;
  password: string;
  confirm: string;
  phone: string;
  batchYear: string;
  lastClass: string;
  city: string;
  country: string;
  profession: string;
  organization: string;
  linkedin: string;
  consent: boolean;
};

const EMPTY_REG: RegForm = {
  name: '', email: '', password: '', confirm: '', phone: '', batchYear: '', lastClass: '', city: '', country: 'India',
  profession: '', organization: '', linkedin: '', consent: false,
};

function Register() {
  const [f, setF] = useState<RegForm>(EMPTY_REG);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'form' | 'code' | 'done'>('form');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [doneMsg, setDoneMsg] = useState('');
  const set = <K extends keyof RegForm>(k: K, v: RegForm[K]) => setF((s) => ({ ...s, [k]: v }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!f.name.trim()) err.name = 'Please enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) err.email = 'Please enter a valid email';
    if (f.phone.trim() && !/^[\d\s+-]{10,16}$/.test(f.phone.trim())) err.phone = 'Please enter a valid phone number';
    if (f.password.length < 8) err.password = 'Use at least 8 characters';
    if (f.confirm !== f.password) err.confirm = 'The passwords do not match';
    if (!f.batchYear) err.batchYear = 'Please choose the year you left';
    if (f.linkedin && !/^https?:\/\//i.test(f.linkedin.trim())) err.linkedin = 'Please paste the full link, starting with https://';
    if (!f.consent) err.consent = 'Please confirm to continue';
    setErrors(err);
    setError('');
    if (Object.keys(err).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('.input.invalid, [aria-invalid="true"]')?.focus());
      return;
    }
    setBusy(true);
    try {
      const opt = (v: string) => v.trim() || undefined;
      const r = await auth.alumniRegister({
        name: f.name.trim(),
        email: f.email.trim().toLowerCase(),
        password: f.password,
        phone: opt(f.phone),
        batchYear: Number(f.batchYear),
        lastClass: opt(f.lastClass),
        city: opt(f.city),
        country: opt(f.country),
        profession: opt(f.profession),
        organization: opt(f.organization),
        linkedin: opt(f.linkedin),
      });
      setChallengeId(r.challengeId);
      setStep('code');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e2) {
      if (e2 instanceof ApiError && Object.keys(e2.fieldErrors).length) setErrors(e2.fieldErrors);
      setError(errText(e2));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,8}$/.test(code.trim())) {
      setError('Enter the code from the email.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const r = await auth.alumniVerifyEmail(challengeId, code.trim());
      setDoneMsg(r.message);
      setStep('done');
    } catch (e2) {
      setError(errText(e2));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await auth.alumniResendCode(f.email.trim().toLowerCase());
      setChallengeId(r.challengeId);
      setError('');
      setCode('');
    } catch (e2) {
      setError(errText(e2));
    } finally {
      setBusy(false);
    }
  };

  const field = (k: keyof RegForm, label: string, opts: { required?: boolean; type?: string; full?: boolean; placeholder?: string; autoComplete?: string } = {}) => (
    <div className={`field${opts.full ? ' full' : ''}`}>
      <label htmlFor={`ar-${k}`}>
        {label}
        {opts.required && <span className="req" aria-hidden="true">*</span>}
      </label>
      <input
        id={`ar-${k}`}
        type={opts.type ?? 'text'}
        placeholder={opts.placeholder}
        autoComplete={opts.autoComplete}
        className={`input${errors[k] ? ' invalid' : ''}`}
        aria-invalid={!!errors[k] || undefined}
        value={f[k] as string}
        onChange={(e) => set(k, e.target.value as never)}
      />
      {errors[k] && (
        <span className="err" role="alert">
          {errors[k]}
        </span>
      )}
    </div>
  );

  if (step === 'done') {
    return (
      <Shell path="/alumni/register" title="Alumni Registration" lead="Welcome back to Lakshaya.">
        <div className="empty" style={{ maxWidth: 720, margin: '0 auto' }}>
          <span className="icon-badge" style={{ background: '#eaf5ee', color: '#1d5e36' }}>
            <CircleCheck />
          </span>
          <h2>Thank you, {f.name.split(' ')[0]}!</h2>
          <p>{doneMsg || 'Email verified. The school will review your registration and email you once it is approved.'}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/alumni" className="btn">
              Back to alumni
            </Link>
            <Link to="/alumni/login" className="btn ghost">
              Log in after approval
            </Link>
          </div>
        </div>
      </Shell>
    );
  }

  if (step === 'code') {
    return (
      <Shell path="/alumni/register" title="Alumni Registration" lead="One more step: confirm your email.">
        <form className="card" onSubmit={verify} noValidate style={{ padding: 'clamp(22px,4vw,44px)', maxWidth: 560, margin: '0 auto' }}>
          <span className="icon-badge">
            <MailCheck />
          </span>
          <h3 style={{ marginTop: 14 }}>Check your email</h3>
          <p style={{ marginTop: 8 }}>
            We sent a code to <strong>{f.email.trim().toLowerCase()}</strong>. Enter it below to confirm your email address.
          </p>
          <div className="field" style={{ marginTop: 20 }}>
            <label htmlFor="ar-code">Verification code</label>
            <input
              id="ar-code"
              className="input"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              data-autofocus
              style={{ letterSpacing: '0.3em', fontSize: '1.2rem', maxWidth: 220 }}
            />
          </div>
          {error && (
            <div className="alert bad" role="alert" style={{ marginTop: 16 }}>
              <CircleAlert /> <span>{error}</span>
            </div>
          )}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 20 }}>
            <button type="submit" className="btn red" disabled={busy}>
              {busy ? 'Checking…' : 'Confirm email'}
            </button>
            <button type="button" className="btn ghost sm" onClick={resend} disabled={busy}>
              Send a new code
            </button>
          </div>
        </form>
      </Shell>
    );
  }

  return (
    <Shell path="/alumni/register" title="Alumni Registration" lead="Studied at Lakshaya? Register to join the alumni network. Fields marked * are required.">
      <div className="two-col">
        <form className="card" onSubmit={submit} noValidate style={{ padding: 'clamp(22px,4vw,44px)' }}>
          <h3>Your time at Lakshaya</h3>
          <div className="form-grid" style={{ marginTop: 20 }}>
            {field('name', 'Full name (as in school records)', { required: true, full: true, autoComplete: 'name' })}
            <div className="field">
              <label htmlFor="ar-batchYear">
                Year you left Lakshaya<span className="req" aria-hidden="true">*</span>
              </label>
              <select id="ar-batchYear" className={`input${errors.batchYear ? ' invalid' : ''}`} value={f.batchYear} onChange={(e) => set('batchYear', e.target.value)} aria-invalid={!!errors.batchYear || undefined}>
                <option value="">Choose year</option>
                {BATCHES.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
              {errors.batchYear && <span className="err" role="alert">{errors.batchYear}</span>}
            </div>
            <div className="field">
              <label htmlFor="ar-lastClass">Last class at Lakshaya</label>
              <select id="ar-lastClass" className="input" value={f.lastClass} onChange={(e) => set('lastClass', e.target.value)}>
                <option value="">Choose class</option>
                {CLASSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <h3 style={{ marginTop: 36 }}>Where you are now</h3>
          <div className="form-grid" style={{ marginTop: 20 }}>
            {field('profession', 'Profession / course', { placeholder: 'e.g. Engineer, B.Com student' })}
            {field('organization', 'Organisation / college')}
            {field('city', 'City')}
            {field('country', 'Country')}
            {field('linkedin', 'LinkedIn profile', { full: true, type: 'url', placeholder: 'https://www.linkedin.com/in/…' })}
          </div>

          <h3 style={{ marginTop: 36 }}>Your account</h3>
          <div className="form-grid" style={{ marginTop: 20 }}>
            {field('email', 'Email', { required: true, type: 'email', autoComplete: 'email' })}
            {field('phone', 'Mobile', { type: 'tel', autoComplete: 'tel' })}
            {field('password', 'Password', { required: true, type: 'password', autoComplete: 'new-password', placeholder: 'At least 8 characters' })}
            {field('confirm', 'Repeat password', { required: true, type: 'password', autoComplete: 'new-password' })}
            <div className="field full" style={{ gap: 12 }}>
              <label className="toggle">
                <input type="checkbox" checked={f.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={!!errors.consent || undefined} /> I confirm I studied at Lakshaya
                International School and agree to the school verifying these details.<span style={{ color: 'var(--red)' }}>*</span>
              </label>
              {errors.consent && <span className="err" role="alert">{errors.consent}</span>}
            </div>
          </div>

          {error && (
            <div className="alert bad" role="alert" style={{ marginTop: 18 }}>
              <CircleAlert />
              <span>{error}</span>
            </div>
          )}
          <button type="submit" className="btn red" style={{ marginTop: 20 }} disabled={busy}>
            {busy ? 'Submitting…' : 'Register'}
          </button>
        </form>
        <aside className="sticky-aside stack">
          <div className="card navy">
            <span className="icon-badge">
              <ShieldCheck />
            </span>
            <h4 style={{ marginTop: 14 }}>Your privacy</h4>
            <p style={{ marginTop: 8, fontSize: '0.95rem' }}>
              Only approved alumni can see the directory, and you choose later whether your email, phone and city are shown.
            </p>
          </div>
          <div className="alert info">
            <MapPin />
            <span>
              Visiting Ahmedabad? Alumni are always welcome at the campus — call <a href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`}>{SCHOOL.phones[0]}</a> first.
            </span>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

// ---------- Events (alumni only) ----------

function EventCard({ event, onRegister, onCancel, busy }: { event: AlumniEvent; onRegister?: () => void; onCancel?: () => void; busy?: boolean }) {
  const d = new Date(event.startAt);
  const past = d.getTime() < Date.now();
  const full = event.capacity !== null && event.registeredCount >= event.capacity;
  const mine = event.myRegistration?.status === 'registered';
  return (
    <article className="card hover" style={{ display: 'grid', gridTemplateColumns: '84px minmax(0,1fr)', gap: 20, opacity: past ? 0.75 : 1 }}>
      <div className="date-block">
        <strong>{d.getDate()}</strong>
        <span>{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
        <span style={{ color: 'var(--muted)' }}>{d.getFullYear()}</span>
      </div>
      <div>
        <h3 style={{ fontSize: '1.15rem' }}>{event.title}</h3>
        <p className="muted" style={{ marginTop: 6, fontSize: '0.9rem' }}>
          {fmtDateTime(event.startAt)}
          {event.venue ? ` · ${event.venue}` : ''}
        </p>
        {event.description && <p style={{ marginTop: 10 }}>{event.description}</p>}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14, flexWrap: 'wrap' }}>
          {past ? (
            <span className="chip">Past event</span>
          ) : mine ? (
            <>
              <span className="chip red">
                <CircleCheck size={14} /> You&apos;re registered
              </span>
              <button type="button" className="btn ghost sm" onClick={onCancel} disabled={busy}>
                Cancel
              </button>
            </>
          ) : !event.registrationOpen ? (
            <span className="chip">Registration closed</span>
          ) : full ? (
            <span className="chip">Full</span>
          ) : (
            <button type="button" className="btn red sm" onClick={onRegister} disabled={busy}>
              Register
            </button>
          )}
          {event.onlineLink && !past && (
            <a className="text-link" href={event.onlineLink} target="_blank" rel="noopener noreferrer">
              Join online <Arrow />
            </a>
          )}
          <span className="muted" style={{ fontSize: '0.85rem' }}>
            {event.registeredCount} attending{event.capacity ? ` · ${event.capacity} seats` : ''}
          </span>
        </div>
      </div>
    </article>
  );
}

function Events() {
  const { session, logout } = useAlumniSession();
  const [events, setEvents] = useState<AlumniEvent[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const signedIn = session.status === 'in';

  const load = useCallback(() => {
    alumniApi
      .events()
      .then(setEvents)
      .catch((e) => {
        setEvents([]);
        setMsg({ ok: false, text: errText(e) });
      });
  }, []);
  useEffect(() => {
    if (signedIn) load();
  }, [signedIn, load]);

  const act = async (id: string, fn: () => Promise<unknown>, ok: string) => {
    setBusyId(id);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: ok });
      load();
    } catch (e) {
      setMsg({ ok: false, text: errText(e) });
    } finally {
      setBusyId(null);
    }
  };

  const upcoming = (events ?? []).filter((e) => new Date(e.startAt).getTime() >= Date.now()).sort((a, b) => a.startAt.localeCompare(b.startAt));
  const past = (events ?? []).filter((e) => new Date(e.startAt).getTime() < Date.now());

  return (
    <Shell path="/alumni/events" title="Alumni Events" lead="Reunions, homecomings and career talks hosted by the school.">
      {session.status === 'loading' && <p className="muted">Loading…</p>}
      {session.status === 'out' && <MembersOnly what="alumni events" />}
      {session.status === 'in' && (
        <div className="stack" style={{ ['--gap' as string]: '48px' }}>
          <div>
            <SignedInBar me={session.me} onLogout={logout} />
            {msg && (
              <div className={`alert ${msg.ok ? 'ok' : 'bad'}`} role="status">
                {msg.ok ? <CircleCheck /> : <CircleAlert />} <span>{msg.text}</span>
              </div>
            )}
          </div>
          {events === null ? (
            <p className="muted">Loading events…</p>
          ) : upcoming.length ? (
            <div className="grid" style={{ gap: 16 }}>
              {upcoming.map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                  busy={busyId === e.id}
                  onRegister={() => act(e.id, () => alumniApi.registerForEvent(e.id), `You are registered for ${e.title}. See you there!`)}
                  onCancel={() => act(e.id, () => alumniApi.cancelRegistration(e.id), 'Your registration was cancelled.')}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={CalendarDays} title="No upcoming alumni events">
              New events will be announced here and by email.
            </EmptyState>
          )}
          {past.length > 0 && (
            <section>
              <h3 style={{ marginBottom: 16 }}>Past events</h3>
              <div className="grid" style={{ gap: 16 }}>
                {past.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </Shell>
  );
}

const PAGES: Record<string, () => ReactElement> = {
  '/alumni': Overview,
  '/alumni/directory': Directory,
  '/alumni/events': Events,
  '/alumni/register': Register,
  '/alumni/login': Login,
};

export const ALUMNI_PATHS = Object.keys(PAGES);

export function AlumniPage({ path }: { path: string }) {
  const Page = PAGES[path];
  return <Page />;
}
