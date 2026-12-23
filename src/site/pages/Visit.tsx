import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarCheck, CalendarDays, CircleAlert, CircleCheck, Clock, Download, MailCheck, MapPin, School, Sparkles, UserRound } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { SCHOOL } from '../data/content';
import { ApiError } from '../../services/api';
import { siteApi, type Host, type Slots } from '../../services/contentApi';

// Plan a campus visit: live slots from lakshya-backend (appointments). The visitor confirms
// their email with a code, which gives a one-time token for the booking.

const DAYS_SHOWN = 14;
const pad = (n: number) => String(n).padStart(2, '0');
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const fmtLong = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');

/** Google Calendar link + downloadable .ics for the confirmed visit. */
function calendarLinks(title: string, startAt: string, endAt: string, where: string) {
  const g = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${g(startAt)}/${g(endAt)}&location=${encodeURIComponent(where)}`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lakshaya International School//Campus visit//EN',
    'BEGIN:VEVENT',
    `UID:${g(startAt)}-${Math.random().toString(36).slice(2)}@lakshaya`,
    `DTSTAMP:${g(new Date().toISOString())}`,
    `DTSTART:${g(startAt)}`,
    `DTEND:${g(endAt)}`,
    `SUMMARY:${title}`,
    `LOCATION:${where.replace(/,/g, '\\,')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  return { google, icsHref: `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}` };
}

type Step = 'pick' | 'details' | 'code' | 'done';

export function VisitPage() {
  const [hosts, setHosts] = useState<Host[] | null>(null);
  const [hostId, setHostId] = useState('');
  const [days, setDays] = useState<Record<string, Slots | 'loading' | 'error'>>({});
  const [day, setDay] = useState('');
  const [slot, setSlot] = useState<{ startAt: string; endAt: string } | null>(null);
  const [step, setStep] = useState<Step>('pick');
  const [f, setF] = useState({ name: '', email: '', phone: '', purpose: '', message: '' });
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState<{ status: string; startAt: string; endAt: string } | null>(null);

  const host = hosts?.find((h) => h.id === hostId) ?? null;
  const dates = useMemo(() => {
    const today = new Date();
    return Array.from({ length: Math.min(DAYS_SHOWN, host?.maxDaysAhead ?? DAYS_SHOWN) }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));
  }, [host]);

  useEffect(() => {
    siteApi
      .visitHosts()
      .then((h) => {
        setHosts(h);
        if (h.length === 1) setHostId(h[0].id);
      })
      .catch(() => setHosts([]));
  }, []);

  // Availability for the next two weeks, so empty days are visibly greyed out.
  useEffect(() => {
    if (!host) return;
    setDays({});
    setDay('');
    setSlot(null);
    setF((s) => ({ ...s, purpose: host.purposes[0] ?? 'Campus visit' }));
    let live = true;
    for (const d of dates) {
      const key = isoDay(d);
      setDays((m) => ({ ...m, [key]: 'loading' }));
      siteApi
        .visitSlots(host.id, key)
        .then((s) => live && setDays((m) => ({ ...m, [key]: s })))
        .catch(() => live && setDays((m) => ({ ...m, [key]: 'error' })));
    }
    return () => {
      live = false;
    };
  }, [host, dates]);

  // Pick the first day with free slots automatically.
  useEffect(() => {
    if (day || !host) return;
    const first = dates.map(isoDay).find((k) => typeof days[k] === 'object' && (days[k] as Slots).slots.length);
    if (first) setDay(first);
  }, [days, day, dates, host]);

  const daySlots = day && typeof days[day] === 'object' ? (days[day] as Slots) : null;
  const where = host?.location || `${SCHOOL.name}, Ahmedabad`;

  const sendCode = async (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) return setError('Please enter your name and a valid email.');
    if (f.phone.trim() && !/^[\d\s+-]{10,16}$/.test(f.phone.trim())) return setError('Please enter a valid mobile number.');
    setBusy(true);
    setError('');
    try {
      const r = await siteApi.visitorRequestCode(f.email.trim().toLowerCase(), f.name.trim());
      setChallengeId(r.challengeId);
      setStep('code');
    } catch (e2) {
      setError(errText(e2));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!host || !slot) return;
    setBusy(true);
    setError('');
    try {
      await siteApi.visitorVerifyCode(challengeId, code.trim());
      const appt = await siteApi.bookVisit({
        hostId: host.id,
        startAt: slot.startAt,
        purpose: f.purpose || 'Campus visit',
        message: f.message.trim() || undefined,
        name: f.name.trim(),
        phone: f.phone.trim() || undefined,
        mode: 'in_person',
      });
      setBooked({ status: appt.status, startAt: appt.startAt, endAt: appt.endAt });
      setStep('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e2) {
      setError(errText(e2));
      // The slot may have just been taken: refresh that day.
      if (e2 instanceof ApiError && e2.status === 409 && day) {
        siteApi.visitSlots(host.id, day).then((s) => setDays((m) => ({ ...m, [day]: s })));
        setSlot(null);
        setStep('pick');
      }
    } finally {
      setBusy(false);
    }
  };

  const summary = (
    <aside className="sticky-aside stack">
      <div className="card navy visit-summary">
        <span className="eyebrow light">
          <Sparkles size={14} /> Your visit
        </span>
        <ul>
          <li className={host ? 'set' : ''}>
            <School /> <span>{host?.name ?? 'Choose who to meet'}</span>
          </li>
          <li className={slot ? 'set' : ''}>
            <CalendarDays /> <span>{slot ? fmtLong(slot.startAt) : day ? fmtLong(`${day}T12:00:00`) : 'Pick a day'}</span>
          </li>
          <li className={slot ? 'set' : ''}>
            <Clock /> <span>{slot ? `${fmtTime(slot.startAt)} – ${fmtTime(slot.endAt)}` : 'Pick a time'}</span>
          </li>
          <li className={f.name ? 'set' : ''}>
            <UserRound /> <span>{f.name || 'Your details'}</span>
          </li>
          <li className="set">
            <MapPin /> <span>{where}</span>
          </li>
        </ul>
      </div>
      <div className="card">
        <h4>What to expect</h4>
        <ol className="visit-steps">
          <li>A warm welcome at the front office</li>
          <li>A walk through classrooms, labs, library and play areas</li>
          <li>Time with our admissions counsellor for your questions</li>
        </ol>
        <p className="muted" style={{ marginTop: 10, fontSize: '0.9rem' }}>
          Can&apos;t find a time? Call <a href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`}>{SCHOOL.phones[0]}</a>.
        </p>
      </div>
    </aside>
  );

  if (step === 'done' && booked && host) {
    const links = calendarLinks(`Campus visit – ${SCHOOL.name}`, booked.startAt, booked.endAt, where);
    const pending = booked.status === 'requested';
    return (
      <PageShell group="Admissions" title="Book a Campus Visit" path="/admissions/visit" noCta lead="See you soon at Lakshaya.">
        <div className="empty visit-done" style={{ maxWidth: 760, margin: '0 auto' }}>
          <span className="icon-badge" style={{ background: 'rgba(232, 217, 139, 0.35)', color: 'var(--navy)' }}>
            <CalendarCheck />
          </span>
          <h2>{pending ? 'Request received!' : 'Your visit is booked!'}</h2>
          <p>
            <strong>{fmtLong(booked.startAt)}</strong>, {fmtTime(booked.startAt)} – {fmtTime(booked.endAt)} with {host.name}.{' '}
            {pending ? 'The school will confirm the time by email shortly.' : 'A confirmation has been sent to your email.'}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <a className="btn red" href={links.google} target="_blank" rel="noopener noreferrer">
              <CalendarDays /> Add to Google Calendar
            </a>
            <a className="btn ghost" href={links.icsHref} download="lakshaya-campus-visit.ics">
              <Download /> Download .ics
            </a>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell
      group="Admissions"
      title="Book a Campus Visit"
      path="/admissions/visit"
      noCta
      heading={
        <>
          Come and see <span style={{ color: 'var(--gold)' }}>Lakshaya</span> for yourself.
        </>
      }
      lead="Choose a time that suits you. Real availability, instant confirmation by email."
    >
      <div className="two-col">
        <div className="stack" style={{ ['--gap' as string]: '24px' }}>
          {hosts === null ? (
            <p className="muted">Loading available times…</p>
          ) : hosts.length === 0 ? (
            <div className="alert info">
              <CircleAlert />
              <span>
                Online booking isn&apos;t open right now. Please call <a href={`tel:${SCHOOL.phones[0].replace(/\s/g, '')}`}>{SCHOOL.phones[0]}</a> to arrange a visit.
              </span>
            </div>
          ) : (
            <>
              {hosts.length > 1 && (
                <section className="card">
                  <h3>1. Who would you like to meet?</h3>
                  <div className="visit-hosts">
                    {hosts.map((h) => (
                      <button key={h.id} type="button" className={`visit-host${h.id === hostId ? ' on' : ''}`} onClick={() => setHostId(h.id)} aria-pressed={h.id === hostId}>
                        <strong>{h.name}</strong>
                        {h.description && <span>{h.description}</span>}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {host && (
                <section className="card">
                  <h3>{hosts.length > 1 ? '2. ' : '1. '}Pick a day</h3>
                  <div className="visit-days" role="listbox" aria-label="Available days">
                    {dates.map((d) => {
                      const key = isoDay(d);
                      const s = days[key];
                      const n = typeof s === 'object' ? s.slots.length : 0;
                      const loading = s === 'loading' || s === undefined;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="option"
                          aria-selected={day === key}
                          className={`visit-day${day === key ? ' on' : ''}${!loading && !n ? ' off' : ''}`}
                          disabled={!loading && !n}
                          onClick={() => {
                            setDay(key);
                            setSlot(null);
                          }}
                        >
                          <span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                          <strong>{d.getDate()}</strong>
                          <small>{loading ? '…' : n ? `${n} free` : 'closed'}</small>
                        </button>
                      );
                    })}
                  </div>

                  {day && (
                    <>
                      <h3 style={{ marginTop: 24 }}>Choose a time</h3>
                      {daySlots?.slots.length ? (
                        <div className="visit-times">
                          {daySlots.slots.map((s) => (
                            <button key={s.startAt} type="button" className={`visit-time${slot?.startAt === s.startAt ? ' on' : ''}`} onClick={() => setSlot(s)} aria-pressed={slot?.startAt === s.startAt}>
                              {fmtTime(s.startAt)}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="muted">No free times on this day.</p>
                      )}
                    </>
                  )}

                  {slot && step === 'pick' && (
                    <button type="button" className="btn red" style={{ marginTop: 22 }} onClick={() => setStep('details')}>
                      Continue with {fmtTime(slot.startAt)} <CalendarCheck />
                    </button>
                  )}
                </section>
              )}

              {slot && step === 'details' && (
                <form className="card" onSubmit={sendCode} noValidate>
                  <h3>Your details</h3>
                  <div className="form-grid" style={{ marginTop: 16 }}>
                    <div className="field full">
                      <label htmlFor="v-name">Parent / guardian name</label>
                      <input id="v-name" className="input" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} data-autofocus />
                    </div>
                    <div className="field">
                      <label htmlFor="v-email">Email (for your code)</label>
                      <input id="v-email" type="email" className="input" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
                    </div>
                    <div className="field">
                      <label htmlFor="v-phone">Mobile</label>
                      <input id="v-phone" type="tel" className="input" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
                    </div>
                    {host && host.purposes.length > 0 && (
                      <div className="field full">
                        <label htmlFor="v-purpose">Purpose</label>
                        <select id="v-purpose" className="input" value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })}>
                          {host.purposes.map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="field full">
                      <label htmlFor="v-msg">Anything we should know? (optional)</label>
                      <textarea id="v-msg" className="input" rows={3} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="e.g. Grade for 2027-28, coming with grandparents" />
                    </div>
                  </div>
                  {error && (
                    <div className="alert bad" role="alert" style={{ marginTop: 16 }}>
                      <CircleAlert /> <span>{error}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
                    <button type="submit" className="btn red" disabled={busy}>
                      <MailCheck /> {busy ? 'Sending code…' : 'Email me a code'}
                    </button>
                    <button type="button" className="btn ghost" onClick={() => setStep('pick')}>
                      Change time
                    </button>
                  </div>
                </form>
              )}

              {step === 'code' && (
                <form className="card" onSubmit={confirm} noValidate>
                  <span className="icon-badge">
                    <MailCheck />
                  </span>
                  <h3 style={{ marginTop: 12 }}>Check your email</h3>
                  <p style={{ marginTop: 6 }}>
                    We sent a code to <strong>{f.email.trim().toLowerCase()}</strong>. Enter it to confirm your visit.
                  </p>
                  <div className="field" style={{ marginTop: 16 }}>
                    <label htmlFor="v-code">Code</label>
                    <input
                      id="v-code"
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
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 18 }}>
                    <button type="submit" className="btn red" disabled={busy || code.length < 4}>
                      <CircleCheck /> {busy ? 'Booking…' : 'Confirm visit'}
                    </button>
                    <button type="button" className="btn ghost" onClick={() => setStep('details')}>
                      Back
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
        {summary}
      </div>
    </PageShell>
  );
}
