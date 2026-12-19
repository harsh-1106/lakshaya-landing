import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Camera, CircleAlert, CircleCheck, GraduationCap, HandHeart, Newspaper } from 'lucide-react';
import { MembersOnly, Shell, SignedInBar, errText, useAlumniSession } from './alumniShared';
import { EmptyState } from '../components/ui';
import { PostCard } from '../components/CmsBlocks';
import { AlbumGrid } from '../components/AlbumViewer';
import { alumniApi, type AlumniProfile, type Pledge, type PledgeType, type Story } from '../../services/schoolApi';
import type { Album, Post } from '../../services/contentApi';

// Pages for logged-in alumni: own profile and privacy, offers to help, alumni news and albums.

function Member({ path, title, lead, what, children }: { path: string; title: string; lead: string; what: string; children: ReactNode }) {
  const { session, logout } = useAlumniSession();
  return (
    <Shell path={path} title={title} lead={lead}>
      {session.status === 'loading' && <p className="muted">Loading…</p>}
      {session.status === 'out' && <MembersOnly what={what} />}
      {session.status === 'in' && (
        <>
          <SignedInBar me={session.me} onLogout={logout} />
          {children}
        </>
      )}
    </Shell>
  );
}

type Msg = { ok: boolean; text: string } | null;

function Note({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return (
    <div className={`alert ${msg.ok ? 'ok' : 'bad'}`} role="status" style={{ marginTop: 18 }}>
      {msg.ok ? <CircleCheck /> : <CircleAlert />} <span>{msg.text}</span>
    </div>
  );
}

// ---------- My profile ----------

export function MyProfile() {
  return (
    <Member path="/alumni/profile" title="My Profile" lead="Keep your details current, and choose what other alumni can see." what="your profile">
      <ProfileLoader />
    </Member>
  );
}

function ProfileLoader() {
  const [p, setP] = useState<AlumniProfile | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    alumniApi.profile().then(setP).catch((e) => setError(errText(e)));
  }, []);
  if (error) return <Note msg={{ ok: false, text: error }} />;
  return p ? <ProfileForm initial={p} /> : <p className="muted">Loading your profile…</p>;
}

const FIELDS = [
  ['profession', 'Profession / course', 'text', 100],
  ['organization', 'Organisation / college', 'text', 150],
  ['city', 'City', 'text', 80],
  ['country', 'Country', 'text', 80],
  ['phone', 'Mobile', 'tel', 18],
  ['linkedin', 'LinkedIn profile', 'url', 300],
] as const;

const PRIVACY = [
  ['inDirectory', 'List me in the alumni directory'],
  ['showEmail', 'Show my email'],
  ['showPhone', 'Show my mobile number'],
  ['showCity', 'Show my city'],
] as const;

function ProfileForm({ initial }: { initial: AlumniProfile }) {
  const [f, setF] = useState({
    profession: initial.profession ?? '',
    organization: initial.organization ?? '',
    city: initial.city ?? '',
    country: initial.country ?? '',
    phone: initial.phone ?? '',
    linkedin: initial.linkedin ?? '',
    bio: initial.bio,
    achievements: initial.achievements,
  });
  const [privacy, setPrivacy] = useState({ inDirectory: false, showEmail: false, showPhone: false, showCity: false, ...initial.privacy });
  const [announcements, setAnnouncements] = useState(initial.announcements);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (f.linkedin.trim() && !/^https?:\/\//i.test(f.linkedin.trim())) return setMsg({ ok: false, text: 'Please paste the full LinkedIn link, starting with https://' });
    setBusy(true);
    setMsg(null);
    try {
      const { phone, linkedin, ...text } = f;
      await alumniApi.updateProfile({ ...text, phone: phone.trim() || null, linkedin: linkedin.trim() || null, privacy, announcements });
      setMsg({ ok: true, text: 'Your profile is saved.' });
    } catch (e2) {
      setMsg({ ok: false, text: errText(e2) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="two-col">
      <form className="card" onSubmit={save} noValidate style={{ padding: 'clamp(22px,4vw,44px)' }}>
        <h3>Where you are now</h3>
        <div className="form-grid" style={{ marginTop: 20 }}>
          {FIELDS.map(([k, label, type, max]) => (
            <div key={k} className="field">
              <label htmlFor={`ap-${k}`}>{label}</label>
              <input id={`ap-${k}`} className="input" type={type} maxLength={max} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
            </div>
          ))}
          <div className="field full">
            <label htmlFor="ap-bio">About you</label>
            <textarea id="ap-bio" className="input" rows={4} maxLength={3000} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
          </div>
          <div className="field full">
            <label htmlFor="ap-ach">Achievements</label>
            <textarea id="ap-ach" className="input" rows={3} maxLength={3000} value={f.achievements} onChange={(e) => setF({ ...f, achievements: e.target.value })} />
          </div>
        </div>
        <h3 style={{ marginTop: 36 }}>What other alumni see</h3>
        <div className="stack" style={{ ['--gap' as string]: '12px', marginTop: 18 }}>
          {PRIVACY.map(([k, label]) => (
            <label key={k} className="toggle">
              <input type="checkbox" checked={privacy[k]} onChange={(e) => setPrivacy({ ...privacy, [k]: e.target.checked })} /> {label}
            </label>
          ))}
          <label className="toggle">
            <input type="checkbox" checked={announcements} onChange={(e) => setAnnouncements(e.target.checked)} /> Email me school news and event invitations
          </label>
        </div>
        <Note msg={msg} />
        <button type="submit" className="btn red" style={{ marginTop: 22 }} disabled={busy}>
          {busy ? 'Saving…' : 'Save profile'}
        </button>
      </form>
      <aside className="sticky-aside stack">
        <PhotoCard hasPhoto={initial.hasPhoto} />
        <div className="card">
          <h4>School record</h4>
          <dl className="dl" style={{ marginTop: 14 }}>
            {(
              [
                ['Name', initial.name],
                ['Email', initial.email],
                ['Batch', String(initial.batchYear)],
                ['Last class', initial.lastClass],
              ] as const
            )
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd style={{ overflowWrap: 'anywhere' }}>{v}</dd>
                </div>
              ))}
          </dl>
          <p className="muted" style={{ marginTop: 14, fontSize: '0.88rem' }}>
            Something wrong here? Please write to the school office to correct it.
          </p>
        </div>
      </aside>
    </div>
  );
}

function PhotoCard({ hasPhoto }: { hasPhoto: boolean }) {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (hasPhoto) alumniApi.myPhoto().then((r) => setUrl(r.url)).catch(() => undefined);
  }, [hasPhoto]);
  const pick = async (file?: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return setError('The photo must be under 10 MB.');
    setBusy(true);
    setError('');
    try {
      setUrl((await alumniApi.uploadPhoto(file)).url);
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      {url ? (
        <img src={url} alt="Your profile" className="al-photo" />
      ) : (
        <span className="al-photo ph" aria-hidden="true">
          <GraduationCap />
        </span>
      )}
      <button type="button" className="btn ghost sm" style={{ marginTop: 16 }} disabled={busy} onClick={() => input.current?.click()}>
        <Camera /> {busy ? 'Uploading…' : url ? 'Change photo' : 'Add a photo'}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          void pick(file);
        }}
      />
      {error && (
        <p role="alert" style={{ marginTop: 10, color: 'var(--red)' }}>
          {error}
        </p>
      )}
    </div>
  );
}

// ---------- Give back ----------

const AREAS = ['Career guidance', 'College applications', 'Subject help', 'Sports', 'Arts and culture', 'Guest lecture', 'Internships'];
const AMOUNTS = ['Up to ₹5,000', '₹5,000 – ₹25,000', '₹25,000 – ₹1,00,000', 'Above ₹1,00,000', 'In kind (books, equipment…)'];
const STATUS = { new: 'Received', contacted: 'School has contacted you', closed: 'Closed' };

export function GiveBack() {
  return (
    <Member path="/alumni/give-back" title="Give Back" lead="Offer to mentor students, or to support the school. The school office will get in touch with you." what="this page">
      <GiveBackBody />
    </Member>
  );
}

function GiveBackBody() {
  const [mine, setMine] = useState<Pledge[]>([]);
  const [type, setType] = useState<PledgeType>('mentorship');
  const [areas, setAreas] = useState<string[]>([]);
  const [f, setF] = useState({ availability: '', amountRange: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const load = useCallback(() => void alumniApi.pledges().then(setMine).catch((e) => setMsg({ ok: false, text: errText(e) })), []);
  useEffect(load, [load]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (type === 'mentorship' && !areas.length) return setMsg({ ok: false, text: 'Choose at least one thing you can help with.' });
    setBusy(true);
    setMsg(null);
    const message = f.message.trim() || undefined;
    try {
      await alumniApi.createPledge(type === 'mentorship' ? { type, areas, availability: f.availability.trim() || undefined, message } : { type, amountRange: f.amountRange || undefined, message });
      setMsg({ ok: true, text: 'Thank you! The school office will contact you.' });
      setAreas([]);
      setF({ availability: '', amountRange: '', message: '' });
      load();
    } catch (e2) {
      setMsg({ ok: false, text: errText(e2) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="two-col">
      <form className="card" onSubmit={submit} noValidate style={{ padding: 'clamp(22px,4vw,44px)' }}>
        <h3>How would you like to help?</h3>
        <div className="seg" role="group" aria-label="Kind of help" style={{ marginTop: 18 }}>
          {(
            [
              ['mentorship', 'Mentor students'],
              ['donation', 'Support the school'],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" className={type === k ? 'on' : undefined} aria-pressed={type === k} onClick={() => setType(k)}>
              {label}
            </button>
          ))}
        </div>
        <div className="form-grid" style={{ marginTop: 22 }}>
          {type === 'mentorship' ? (
            <>
              <fieldset className="field full" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="label">I can help with</legend>
                <div className="al-areas">
                  {AREAS.map((a) => (
                    <label key={a} className="toggle">
                      <input type="checkbox" checked={areas.includes(a)} onChange={(e) => setAreas(e.target.checked ? [...areas, a] : areas.filter((x) => x !== a))} /> {a}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="field full">
                <label htmlFor="gb-when">When are you available?</label>
                <input id="gb-when" className="input" maxLength={200} placeholder="e.g. Saturday mornings, online" value={f.availability} onChange={(e) => setF({ ...f, availability: e.target.value })} />
              </div>
            </>
          ) : (
            <div className="field full">
              <label htmlFor="gb-amount">Amount you have in mind (optional)</label>
              <select id="gb-amount" className="input" value={f.amountRange} onChange={(e) => setF({ ...f, amountRange: e.target.value })}>
                <option value="">Prefer to discuss</option>
                {AMOUNTS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
              <small className="muted">No payment is taken here. The school office will talk to you first.</small>
            </div>
          )}
          <div className="field full">
            <label htmlFor="gb-msg">Message (optional)</label>
            <textarea id="gb-msg" className="input" rows={4} maxLength={2000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          </div>
        </div>
        <Note msg={msg} />
        <button type="submit" className="btn red" style={{ marginTop: 20 }} disabled={busy}>
          <HandHeart /> {busy ? 'Sending…' : 'Send my offer'}
        </button>
      </form>
      <aside className="sticky-aside">
        <div className="card">
          <h4>Your offers</h4>
          {mine.length ? (
            <dl className="dl" style={{ marginTop: 14 }}>
              {mine.map((p) => (
                <div key={p.id}>
                  <dt>{new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</dt>
                  <dd>
                    {p.type === 'mentorship' ? `Mentoring: ${p.areas.join(', ')}` : `Support${p.amountRange ? `: ${p.amountRange}` : ''}`}
                    <br />
                    <span className="chip">{STATUS[p.status]}</span>
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="muted" style={{ marginTop: 10 }}>
              Offers you send will be listed here.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

// ---------- News and albums for alumni ----------

export function AlumniNews() {
  return (
    <Member path="/alumni/news" title="Alumni News" lead="News, stories and photo albums for alumni." what="alumni news">
      <NewsBody />
    </Member>
  );
}

function NewsBody() {
  const [d, setD] = useState<{ posts: Post[]; albums: Album[]; stories: Story[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    Promise.all([alumniApi.news(), alumniApi.gallery(), alumniApi.stories()])
      .then(([posts, albums, stories]) => setD({ posts, albums, stories }))
      .catch((e) => setError(errText(e)));
  }, []);
  if (error) return <Note msg={{ ok: false, text: error }} />;
  if (!d) return <p className="muted">Loading…</p>;
  if (!d.posts.length && !d.albums.length && !d.stories.length)
    return (
      <EmptyState icon={Newspaper} title="No alumni news yet">
        News, stories and reunion photos from the school will appear here.
      </EmptyState>
    );
  return (
    <div className="stack" style={{ ['--gap' as string]: '48px' }}>
      {d.posts.length > 0 && (
        <div className="life-feed">
          {d.posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
      {d.stories.length > 0 && (
        <section>
          <h2 style={{ marginBottom: 24 }}>Alumni stories</h2>
          <div className="grid grid-3">
            {d.stories.map((s) => (
              <StoryCard key={s.id} story={s} />
            ))}
          </div>
        </section>
      )}
      {d.albums.length > 0 && (
        <section>
          <h2 style={{ marginBottom: 24 }}>Albums</h2>
          <AlbumGrid albums={d.albums} load={alumniApi.album} />
        </section>
      )}
    </div>
  );
}

/** One alumni story; the text opens in place. */
export function StoryCard({ story }: { story: Story }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="card hover">
      {story.image && <img className="cms-card-img" src={story.image.mediumUrl} alt="" loading="lazy" />}
      <h3 style={{ fontSize: '1.1rem' }}>{story.title}</h3>
      {story.alumni?.name && (
        <p className="muted" style={{ marginTop: 6 }}>
          {story.alumni.name}
          {story.alumni.batchYear ? ` · Batch ${story.alumni.batchYear}` : ''}
        </p>
      )}
      {open && story.body && <div className="life-post-body" style={{ marginTop: 12 }} dangerouslySetInnerHTML={{ __html: story.body }} />}
      {story.body && (
        <button type="button" className="text-link" style={{ marginTop: 12 }} onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? 'Show less' : 'Read the story'}
        </button>
      )}
    </article>
  );
}
