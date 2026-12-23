import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Briefcase, CalendarClock, CircleAlert, CircleCheck, FileText, MapPin, Paperclip, Upload, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Dialog } from './Overlay';
import { EmptyState } from './ui';
import { SCHOOL } from '../data/content';
import { ApiError } from '../../services/api';
import { siteApi, type Job, type Post, type PostType } from '../../services/contentApi';

// Website blocks whose content staff manage in the admin console (lakshya-backend CMS).

const fmtDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/** One post. Lists from the API leave out the full text, so it is fetched when the reader opens it. */
export function PostCard({ post }: { post: Pick<Post, 'id' | 'type' | 'slug' | 'title' | 'excerpt' | 'publishedAt' | 'category' | 'coverImage' | 'attachments' | 'link'> }) {
  const [body, setBody] = useState<string | null>(null);
  const [state, setState] = useState<'closed' | 'loading' | 'open' | 'empty'>('closed');
  const toggle = async () => {
    if (state === 'open') return setState('closed');
    if (body !== null) return setState(body ? 'open' : 'empty');
    setState('loading');
    try {
      const full = await siteApi.post(post.type, post.slug);
      setBody(full.body ?? '');
      setState(full.body ? 'open' : 'empty');
    } catch {
      setBody('');
      setState('empty');
    }
  };
  return (
    <article className={`life-post${post.coverImage ? ' has-img' : ''}`}>
      {post.coverImage && <img src={post.coverImage.mediumUrl} alt="" loading="lazy" />}
      <div>
        <span className="life-post-meta">
          {fmtDate(post.publishedAt)}
          {post.category && <span className="chip">{post.category}</span>}
        </span>
        <h3>{post.title}</h3>
        {post.excerpt && <p>{post.excerpt}</p>}
        {state === 'open' && body && <div className="life-post-body" dangerouslySetInnerHTML={{ __html: body }} />}
        {post.slug && state !== 'empty' && (
          <button type="button" className="text-link" onClick={() => void toggle()} aria-expanded={state === 'open'}>
            {state === 'loading' ? 'Loading…' : state === 'open' ? 'Show less' : 'Read more'}
          </button>
        )}
        {post.attachments.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {post.attachments.map((a) => (
              <a key={a.id} className="btn ghost sm" href={a.url} target="_blank" rel="noopener noreferrer">
                <Paperclip /> {a.name ?? 'Download'}
              </a>
            ))}
          </div>
        )}
        {post.link && (
          <a className="text-link" href={post.link} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', marginTop: 8 }}>
            Open link
          </a>
        )}
      </div>
    </article>
  );
}

/** A list of posts of one type (circulars, food menus, activity schedules…). */
export function PostList({ type, icon, emptyTitle, empty }: { type: PostType; icon: LucideIcon; emptyTitle: string; empty: ReactNode }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  useEffect(() => {
    siteApi
      .posts({ type, limit: 30 })
      .then((r) => setPosts(r.items))
      .catch(() => setPosts([]));
  }, [type]);
  if (posts === null) return <p className="muted">Loading…</p>;
  if (!posts.length)
    return (
      <EmptyState icon={icon} title={emptyTitle}>
        {empty}
      </EmptyState>
    );
  return (
    <div className="life-feed">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}

/** Open positions with an online application (CV upload). */
export function Careers() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [applyFor, setApplyFor] = useState<Job | null>(null);
  useEffect(() => {
    siteApi.jobs().then(setJobs).catch(() => setJobs([]));
  }, []);

  if (jobs === null) return <p className="muted">Loading openings…</p>;
  if (!jobs.length)
    return (
      <EmptyState icon={Briefcase} title="No openings listed right now">
        <>
          Current openings will be listed here. You can also write to{' '}
          <a href={`mailto:${SCHOOL.email}`} style={{ color: 'var(--royal)', fontWeight: 600 }}>
            {SCHOOL.email}
          </a>
          .
        </>
      </EmptyState>
    );

  return (
    <>
      <div className="grid" style={{ gap: 16 }}>
        {jobs.map((j) => (
          <article key={j.id} className="card hover job-card">
            <div className="job-head">
              <div>
                <h3>{j.title}</h3>
                <p className="muted">
                  {[j.department, j.employmentType, j.experience && `${j.experience} experience`].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button type="button" className="btn red sm" onClick={() => setApplyFor(j)}>
                Apply now
              </button>
            </div>
            <div className="job-meta">
              <span>
                <Users size={14} /> {j.openings} opening{j.openings === 1 ? '' : 's'}
              </span>
              {j.lastDate && (
                <span>
                  <CalendarClock size={14} /> Apply by {fmtDate(j.lastDate)}
                </span>
              )}
              <span>
                <MapPin size={14} /> Ahmedabad
              </span>
            </div>
            {j.description && <div className="life-post-body" dangerouslySetInnerHTML={{ __html: j.description }} />}
            {j.qualifications && (
              <>
                <h4 style={{ marginTop: 12 }}>Qualifications</h4>
                <div className="life-post-body" dangerouslySetInnerHTML={{ __html: j.qualifications }} />
              </>
            )}
          </article>
        ))}
      </div>
      <Dialog open={!!applyFor} onClose={() => setApplyFor(null)} label="Apply">
        {applyFor && <ApplyForm job={applyFor} onDone={() => setApplyFor(null)} />}
      </Dialog>
    </>
  );
}

function ApplyForm({ job, onDone }: { job: Job; onDone: () => void }) {
  const [f, setF] = useState({ name: '', email: '', phone: '', experience: '', currentOrganization: '', coverLetter: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || !/^[\d\s+-]{10,16}$/.test(f.phone.trim())) return setError('Please enter your name, email and mobile number.');
    if (!file) return setError('Please attach your CV (PDF or Word).');
    if (file.size > 5 * 1024 * 1024) return setError('Your CV must be under 5 MB.');
    setBusy(true);
    setError('');
    const fd = new FormData();
    for (const [k, v] of Object.entries(f)) if (v.trim()) fd.append(k, v.trim());
    fd.append('resume', file);
    try {
      const r = await siteApi.applyForJob(job.id, fd);
      setDone(r.message || 'Thank you! Your application has been received.');
    } catch (e2) {
      setError(e2 instanceof ApiError ? e2.message : 'Your application could not be sent. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div style={{ padding: 'clamp(24px,4vw,36px)', textAlign: 'center' }}>
        <span className="icon-badge" style={{ background: 'rgba(232, 217, 139, 0.35)', color: 'var(--navy)' }}>
          <CircleCheck />
        </span>
        <h3 style={{ marginTop: 12 }}>Application sent</h3>
        <p style={{ marginTop: 8 }}>{done}</p>
        <button type="button" className="btn" style={{ marginTop: 16 }} onClick={onDone}>
          Close
        </button>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate style={{ padding: 'clamp(24px,4vw,36px)' }}>
      <span className="eyebrow">Apply</span>
      <h3 style={{ marginTop: 8, paddingRight: 40 }}>{job.title}</h3>
      <div className="form-grid" style={{ marginTop: 18 }}>
        <div className="field full">
          <label htmlFor="ap-name">Full name</label>
          <input id="ap-name" className="input" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} data-autofocus />
        </div>
        <div className="field">
          <label htmlFor="ap-email">Email</label>
          <input id="ap-email" type="email" className="input" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="ap-phone">Mobile</label>
          <input id="ap-phone" type="tel" className="input" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="ap-exp">Experience</label>
          <input id="ap-exp" className="input" value={f.experience} onChange={(e) => setF({ ...f, experience: e.target.value })} placeholder="e.g. 4 years" />
        </div>
        <div className="field">
          <label htmlFor="ap-org">Current school / organisation</label>
          <input id="ap-org" className="input" value={f.currentOrganization} onChange={(e) => setF({ ...f, currentOrganization: e.target.value })} />
        </div>
        <div className="field full">
          <label htmlFor="ap-cl">Cover letter (optional)</label>
          <textarea id="ap-cl" className="input" rows={4} value={f.coverLetter} onChange={(e) => setF({ ...f, coverLetter: e.target.value })} />
        </div>
        <div className="field full">
          <span className="label">CV / resume</span>
          <button type="button" className="cv-drop" onClick={() => fileRef.current?.click()}>
            <Upload /> {file ? file.name : 'Choose a PDF or Word file (max 5 MB)'}
          </button>
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
      </div>
      {error && (
        <div className="alert bad" role="alert" style={{ marginTop: 16 }}>
          <CircleAlert /> <span>{error}</span>
        </div>
      )}
      <button type="submit" className="btn red" style={{ marginTop: 18 }} disabled={busy}>
        <FileText /> {busy ? 'Sending…' : 'Send application'}
      </button>
    </form>
  );
}
