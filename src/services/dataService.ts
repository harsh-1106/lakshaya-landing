import type {
  StudentInquiry,
  AlumniMember,
  AlumniEvent,
  AlumniRsvp,
  StudentResult,
  NotificationLog,
  NotificationConfig
} from '../types';


const STORAGE_KEYS = {
  INQUIRIES: 'lis_inquiries_data_v1',
  // v2: single-school alumni model (real houses, no sample profiles)
  ALUMNI: 'lis_alumni_data_v2',
  EVENTS: 'lis_alumni_events_v2',
  RESULTS: 'lis_student_results_v1',
  NOTIFICATIONS: 'lis_notification_logs_v1',
  CONFIG: 'lis_notification_config_v1',
  // writes waiting for the backend while it is unreachable
  OUTBOX: 'lis_backend_outbox_v1'
};

/*
 * SHARED FILE: identical copies live in lakshaya-school (Vite) and lakshaya-landing (Next.js).
 * Edit it in lakshaya-school, then run `npm run sync:shared` there to copy it across.
 */

/**
 * Lakshya-backend base URL. Defaults to the same-origin `/api`, which the dev servers proxy
 * to http://127.0.0.1:8000. Each app calls `configureBackend()` once at start-up with its own
 * env value (VITE_API_URL / NEXT_PUBLIC_API_URL) so this file stays framework-neutral.
 */
let BACKEND_BASE_URL = '/api';

export function configureBackend(baseUrl?: string | null) {
  if (baseUrl) BACKEND_BASE_URL = baseUrl.replace(/\/$/, '');
}

// Seed Inquiries
const SEED_INQUIRIES: StudentInquiry[] = [
  {
    id: 'INQ-2025-001',
    studentName: 'Vivaan Dave',
    parentName: 'Rajesh Dave',
    email: 'rajesh.dave@gmail.com',
    phone: '+91 98250 14829',
    grade: 'Grade 5 (Primary)',
    academicYear: '2025-26',
    visitDate: '2025-04-10',
    notes: 'Interested in robotics lab and experiential learning at Shilaj Farm. Transfer from Mumbai.',
    status: 'new',
    createdAt: '2025-03-24T10:30:00Z',
    whatsappNotified: true,
    emailNotified: true,
    adminNotes: 'Awaiting campus tour confirmation'
  },
  {
    id: 'INQ-2025-002',
    studentName: 'Aanya Sharma',
    parentName: 'Dr. Vikram Sharma',
    email: 'v.sharma.ortho@gmail.com',
    phone: '+91 99099 23412',
    grade: 'Pre-Nursery (Early Years)',
    academicYear: '2025-26',
    visitDate: '2025-04-05',
    notes: 'Looking for award-winning early childhood foundation and safe transport with female attendants.',
    status: 'review',
    createdAt: '2025-03-23T14:15:00Z',
    whatsappNotified: true,
    emailNotified: true,
    adminNotes: 'Requested Saturday morning interaction'
  },
  {
    id: 'INQ-2025-003',
    studentName: 'Shaurya Patel',
    parentName: 'Bhavin Patel',
    email: 'bhavin.patel@agrocorp.in',
    phone: '+91 98791 88320',
    grade: 'Grade 8 (Middle School)',
    academicYear: '2025-26',
    visitDate: '2025-04-02',
    notes: 'Student is state-level karate champion and interested in Lakshaya martial arts dojo.',
    status: 'approved',
    createdAt: '2025-03-20T09:00:00Z',
    whatsappNotified: true,
    emailNotified: true,
    adminNotes: 'Admission approved by Principal. Welcome kit dispatched.'
  },
  {
    id: 'INQ-2025-004',
    studentName: 'Diya Parikh',
    parentName: 'Snehal Parikh',
    email: 'snehal.parikh@tcs.com',
    phone: '+91 94260 77192',
    grade: 'Grade 1 (Foundational)',
    academicYear: '2025-26',
    visitDate: '2025-04-08',
    notes: 'Interested in day boarding and holistic Pentagon curriculum.',
    status: 'contacted',
    createdAt: '2025-03-19T11:45:00Z',
    whatsappNotified: true,
    emailNotified: true,
    adminNotes: 'Counselor contacted on phone. Scheduled visit.'
  }
];

// Alumni and alumni events start empty: the directory only ever lists real, admin-verified registrations.
const SEED_ALUMNI: AlumniMember[] = [];
const SEED_EVENTS: AlumniEvent[] = [];

// Seed Student Marksheets
const SEED_RESULTS: StudentResult[] = [
  {
    id: 'RES-2025-X01',
    rollNo: 'LIS2025-X01',
    studentName: 'Aryan Sharma',
    admissionNo: 'LIS/ADM/2018/142',
    classGrade: 'Class 10',
    section: 'Section A',
    dob: '2009-08-14',
    academicYear: '2024-25',
    term: 'Annual Board Assessment & Pre-Board Final',
    fatherName: 'Mr. Manoj Sharma',
    motherName: 'Mrs. Kavita Sharma',
    attendancePercent: 97.4,
    subjects: [
      { name: 'English Communicative (101)', theoryMarks: 76, maxTheory: 80, practicalMarks: 20, maxPractical: 20, total: 96, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Mathematics Standard (041)', theoryMarks: 78, maxTheory: 80, practicalMarks: 20, maxPractical: 20, total: 98, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Science & Experimental Physics (086)', theoryMarks: 75, maxTheory: 80, practicalMarks: 20, maxPractical: 20, total: 95, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Social Science & Civics (087)', theoryMarks: 74, maxTheory: 80, practicalMarks: 20, maxPractical: 20, total: 94, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Hindi Course A (002)', theoryMarks: 73, maxTheory: 80, practicalMarks: 20, maxPractical: 20, total: 93, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Artificial Intelligence & Coding (417)', theoryMarks: 49, maxTheory: 50, practicalMarks: 49, maxPractical: 50, total: 98, maxMarks: 100, grade: 'A1', gradePoint: 10.0 }
    ],
    totalMarksObtained: 574,
    maxTotalMarks: 600,
    percentage: 95.67,
    cgpa: 9.8,
    overallGrade: 'A1 (Outstanding)',
    resultStatus: 'PASSED WITH DISTINCTION',
    teacherRemarks: 'Exemplary academic focus, sharp analytical thinking in STEM, and commendable leadership in inter-house competitions.',
    principalRemark: 'A star scholar of Lakshaya International School. Heartiest congratulations to Aryan and proud parents!',
    issueDate: 'March 24, 2025'
  },
  {
    id: 'RES-2025-VIII04',
    rollNo: 'LIS2025-VIII04',
    studentName: 'Ananya Patel',
    admissionNo: 'LIS/ADM/2020/288',
    classGrade: 'Class 8',
    section: 'Section B',
    dob: '2011-11-20',
    academicYear: '2024-25',
    term: 'Annual Comprehensive Assessment',
    fatherName: 'Mr. Ketan Patel',
    motherName: 'Mrs. Hiral Patel',
    attendancePercent: 96.2,
    subjects: [
      { name: 'English Language & Literature', theoryMarks: 73, maxTheory: 80, practicalMarks: 19, maxPractical: 20, total: 92, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Mathematics & Applied Logic', theoryMarks: 72, maxTheory: 80, practicalMarks: 19, maxPractical: 20, total: 91, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Integrated General Science', theoryMarks: 75, maxTheory: 80, practicalMarks: 20, maxPractical: 20, total: 95, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Social Studies & World Geography', theoryMarks: 70, maxTheory: 80, practicalMarks: 18, maxPractical: 20, total: 88, maxMarks: 100, grade: 'A2', gradePoint: 9.0 },
      { name: 'Gujarati / Sanskrit', theoryMarks: 71, maxTheory: 80, practicalMarks: 19, maxPractical: 20, total: 90, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Robotics & Environmental Science', theoryMarks: 48, maxTheory: 50, practicalMarks: 48, maxPractical: 50, total: 96, maxMarks: 100, grade: 'A1', gradePoint: 10.0 }
    ],
    totalMarksObtained: 552,
    maxTotalMarks: 600,
    percentage: 92.0,
    cgpa: 9.6,
    overallGrade: 'A1 (Distinction)',
    resultStatus: 'PASSED WITH DISTINCTION',
    teacherRemarks: 'Brilliant dedication in science projects and active contributor to Shilaj eco-farm observations. Keep up the high standard!',
    principalRemark: 'Well done Ananya! Promoted to Class 9 with honors.',
    issueDate: 'March 22, 2025'
  },
  {
    id: 'RES-2025-V12',
    rollNo: 'LIS2025-V12',
    studentName: 'Kabir Mehta',
    admissionNo: 'LIS/ADM/2022/419',
    classGrade: 'Class 5',
    section: 'Section A',
    dob: '2014-05-18',
    academicYear: '2024-25',
    term: 'Term 2 Cumulative Evaluation',
    fatherName: 'Mr. Alok Mehta',
    motherName: 'Mrs. Ritu Mehta',
    attendancePercent: 98.1,
    subjects: [
      { name: 'English & Creative Expression', theoryMarks: 70, maxTheory: 80, practicalMarks: 19, maxPractical: 20, total: 89, maxMarks: 100, grade: 'A2', gradePoint: 9.0 },
      { name: 'Mathematics & Mental Ability', theoryMarks: 76, maxTheory: 80, practicalMarks: 20, maxPractical: 20, total: 96, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Environmental Studies (EVS)', theoryMarks: 72, maxTheory: 80, practicalMarks: 19, maxPractical: 20, total: 91, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Hindi Bhasha & Vyakaran', theoryMarks: 69, maxTheory: 80, practicalMarks: 18, maxPractical: 20, total: 87, maxMarks: 100, grade: 'A2', gradePoint: 9.0 },
      { name: 'Computer Basics & Coding Scratch', theoryMarks: 47, maxTheory: 50, practicalMarks: 48, maxPractical: 50, total: 95, maxMarks: 100, grade: 'A1', gradePoint: 10.0 },
      { name: 'Visual Arts & Physical Education', theoryMarks: 45, maxTheory: 50, practicalMarks: 49, maxPractical: 50, total: 94, maxMarks: 100, grade: 'A1', gradePoint: 10.0 }
    ],
    totalMarksObtained: 552,
    maxTotalMarks: 600,
    percentage: 92.0,
    cgpa: 9.4,
    overallGrade: 'A1 (Excellent)',
    resultStatus: 'PROMOTED',
    teacherRemarks: 'Kabir is enthusiastic, quick in mental math, and a disciplined karate trainee in the dojo.',
    principalRemark: 'Wonderful progress Kabir! Promoted to Class 6.',
    issueDate: 'March 20, 2025'
  }
];

// Seed Notification Logs
const SEED_NOTIFICATION_LOGS: NotificationLog[] = [
  {
    id: 'NOTIF-001',
    timestamp: '2025-03-24 10:31 AM',
    recipient: '+91 98250 14829 (Rajesh Dave)',
    channel: 'whatsapp',
    template: 'admission_inquiry_received',
    status: 'Delivered',
    previewText: 'Namaste Rajesh Dave! We have received your admission inquiry for Vivaan Dave (Grade 5) at Lakshaya International School.'
  },
  {
    id: 'NOTIF-002',
    timestamp: '2025-03-24 10:31 AM',
    recipient: 'rajesh.dave@gmail.com',
    channel: 'email',
    template: 'admission_prospectus_pack',
    status: 'Delivered',
    previewText: 'Lakshaya International School - Prospectus 2025-26 & Admission Procedure Guide.'
  },
  {
    id: 'NOTIF-003',
    timestamp: '2025-03-20 09:15 AM',
    recipient: '+91 98791 88320 (Bhavin Patel)',
    channel: 'whatsapp',
    template: 'admission_approved_welcome',
    status: 'Delivered',
    previewText: 'Congratulations! Admission for Shaurya Patel in Grade 8 has been approved by Principal Neha Agrawal.'
  },
  {
    id: 'NOTIF-004',
    timestamp: '2025-03-13 02:05 PM',
    recipient: '+91 99090 11223 (Harsh Agrawal)',
    channel: 'whatsapp',
    template: 'alumni_verification_approved',
    status: 'Delivered',
    previewText: 'Welcome to the Lakshaya Alumni Network! Your alumni membership has been verified by the school.'
  },
  {
    id: 'NOTIF-005',
    timestamp: '2025-03-24 04:00 PM',
    recipient: '+91 98250 99182 (Manoj Sharma)',
    channel: 'whatsapp',
    template: 'result_published_alert',
    status: 'Delivered',
    previewText: 'Annual Examination Result for Aryan Sharma (Roll LIS2025-X01) is now available for download.'
  }
];

// Seed Notification Config
const DEFAULT_CONFIG: NotificationConfig = {
  whatsappEnabled: true,
  whatsappApiKey: 'lk_live_meta_98f4b238a09e2',
  whatsappPhoneId: '108492049182049',
  emailEnabled: true,
  smtpHost: 'smtp.lakshayaschool.com',
  smtpPort: 587,
  smtpUser: 'admissions@lakshayaschool.com',
  senderEmail: 'admissions@lakshayaschool.com',
  senderName: 'Lakshaya International School',
  notifyOnInquiry: true,
  notifyOnInquiryApproval: true,
  notifyOnAlumniApproval: true,
  notifyOnResultPublish: true
};

/* ==================================================================
   Local cache (instant reads, offline fallback)
   ================================================================== */

// False during server rendering (Next.js); reads then fall back to the seed data.
const hasStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

function loadFromStorage<T>(key: string, seed: T): T {
  if (!hasStorage()) return seed;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`LocalStorage failed for ${key}, using memory seed:`, err);
    return seed;
  }
}

function saveToStorage<T>(key: string, data: T): void {
  if (!hasStorage()) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn(`Failed to save ${key} to localStorage:`, err);
  }
}

/* ==================================================================
   Backend connection (Lakshya-backend, FastAPI)
   ================================================================== */

/** Fired on `window` whenever cached data changes (after a sync or a local write). */
export const DATA_EVENT = 'lis-data-changed';

export type BackendStatus = 'unknown' | 'online' | 'offline';
let backendStatus: BackendStatus = 'unknown';
let syncInFlight: Promise<boolean> | null = null;

type OutboxItem = { method: 'POST' | 'PATCH' | 'PUT' | 'DELETE'; path: string; body?: unknown };

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function emitChange() {
  try {
    window.dispatchEvent(new CustomEvent(DATA_EVENT, { detail: { status: backendStatus } }));
  } catch {
    /* non-browser */
  }
}

function setStatus(s: BackendStatus) {
  if (backendStatus !== s) {
    backendStatus = s;
    emitChange();
  }
}

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`${BACKEND_BASE_URL}${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    // The Vite proxy answers 502/503/504 when the backend process isn't running.
    if (res.status >= 502 && res.status <= 504) throw new TypeError('Backend unreachable');
    if (!res.ok) {
      const detail = await res.json().then((j) => (typeof j?.detail === 'string' ? j.detail : '')).catch(() => '');
      throw new ApiError(res.status, detail || `Request failed (${res.status})`);
    }
    setStatus('online');
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  } catch (err) {
    if (!(err instanceof ApiError)) setStatus('offline');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

const isNetworkError = (err: unknown) => !(err instanceof ApiError);

function readOutbox(): OutboxItem[] {
  return loadFromStorage<OutboxItem[]>(STORAGE_KEYS.OUTBOX, []);
}

/**
 * Send a write to the backend. If the backend is unreachable the write is queued and
 * replayed on the next successful sync; validation errors (4xx) are not retried.
 */
function push(item: OutboxItem): void {
  api(item.method, item.path, item.body)
    .then(() => scheduleSync())
    .catch((err) => {
      if (isNetworkError(err)) saveToStorage(STORAGE_KEYS.OUTBOX, [...readOutbox(), item]);
      else console.warn(`Backend rejected ${item.method} ${item.path}:`, err.message);
    });
}

async function flushOutbox(): Promise<void> {
  const queue = readOutbox();
  if (!queue.length) return;
  const left: OutboxItem[] = [];
  for (let i = 0; i < queue.length; i++) {
    try {
      await api(queue[i].method, queue[i].path, queue[i].body);
    } catch (err) {
      if (isNetworkError(err)) {
        left.push(...queue.slice(i));
        break;
      }
      // 4xx: drop it, it will never succeed (e.g. duplicate RSVP)
    }
  }
  saveToStorage(STORAGE_KEYS.OUTBOX, left);
}

let syncTimer: ReturnType<typeof setTimeout> | undefined;
function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => void DataService.sync(), 250);
}

interface SyncSnapshot {
  inquiries: StudentInquiry[];
  alumni: AlumniMember[];
  events: AlumniEvent[];
  results: StudentResult[];
  notifications: NotificationLog[];
  config: NotificationConfig;
}

function logLocal(log: Omit<NotificationLog, 'id' | 'timestamp'>): NotificationLog {
  const logs = DataService.getNotificationLogs();
  const entry: NotificationLog = { ...log, id: `NOTIF-L${Date.now().toString(36).toUpperCase()}`, timestamp: new Date().toISOString() };
  logs.unshift(entry);
  saveToStorage(STORAGE_KEYS.NOTIFICATIONS, logs);
  return entry;
}

type NewInquiry = Omit<StudentInquiry, 'id' | 'createdAt' | 'status' | 'whatsappNotified' | 'emailNotified'>;
type NewAlumni = Omit<AlumniMember, 'id' | 'status' | 'submittedAt'>;

/* ==================================================================
   Public API used by the website, admin console and portals.
   Reads are synchronous from the cache; writes update the cache at once
   and are sent to the backend (queued while offline).
   ================================================================== */

export const DataService = {
  /** 'online' when the last request to Lakshya-backend succeeded. */
  getBackendStatus: (): BackendStatus => backendStatus,

  /** Number of writes waiting for the backend to come back. */
  getPendingWrites: (): number => readOutbox().length,

  /**
   * Replay queued writes, then replace the cache with the backend's data.
   * Resolves `true` when the backend answered. Safe to call often.
   */
  sync: (): Promise<boolean> => {
    if (syncInFlight) return syncInFlight;
    syncInFlight = (async () => {
      try {
        await flushOutbox();
        const snap = await api<SyncSnapshot>('GET', '/sync');
        saveToStorage(STORAGE_KEYS.INQUIRIES, snap.inquiries);
        saveToStorage(STORAGE_KEYS.ALUMNI, snap.alumni);
        saveToStorage(STORAGE_KEYS.EVENTS, snap.events);
        saveToStorage(STORAGE_KEYS.RESULTS, snap.results);
        saveToStorage(STORAGE_KEYS.NOTIFICATIONS, snap.notifications);
        saveToStorage(STORAGE_KEYS.CONFIG, snap.config);
        emitChange();
        return true;
      } catch {
        return false;
      } finally {
        syncInFlight = null;
      }
    })();
    return syncInFlight;
  },

  // ---------- Inquiries ----------
  getInquiries: (): StudentInquiry[] => loadFromStorage(STORAGE_KEYS.INQUIRIES, SEED_INQUIRIES),

  /** Saves to the backend (which also sends the parent acknowledgement). Works offline. */
  createInquiry: async (inquiryData: NewInquiry): Promise<StudentInquiry> => {
    try {
      const rec = await api<StudentInquiry>('POST', '/inquiries', inquiryData);
      saveToStorage(STORAGE_KEYS.INQUIRIES, [rec, ...DataService.getInquiries().filter((i) => i.id !== rec.id)]);
      emitChange();
      scheduleSync();
      return rec;
    } catch (err) {
      if (!isNetworkError(err)) throw err;
    }
    // Offline: keep it locally and send it when the backend is back.
    const inquiries = DataService.getInquiries();
    const local: StudentInquiry = {
      ...inquiryData,
      id: `INQ-LOCAL-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'new',
      whatsappNotified: false,
      emailNotified: false,
    };
    saveToStorage(STORAGE_KEYS.INQUIRIES, [local, ...inquiries]);
    saveToStorage(STORAGE_KEYS.OUTBOX, [...readOutbox(), { method: 'POST', path: '/inquiries', body: inquiryData }]);
    emitChange();
    return local;
  },

  updateInquiryStatus: (id: string, status: StudentInquiry['status'], adminNotes?: string): StudentInquiry | null => {
    const inquiries = DataService.getInquiries();
    const item = inquiries.find((i) => i.id === id);
    if (!item) return null;
    const wasApproved = item.status === 'approved';
    item.status = status;
    if (adminNotes !== undefined) item.adminNotes = adminNotes;
    saveToStorage(STORAGE_KEYS.INQUIRIES, inquiries);
    if (status === 'approved' && !wasApproved) {
      logLocal({
        recipient: `${item.phone} (${item.parentName})`,
        channel: 'whatsapp',
        template: 'admission_approved_welcome',
        status: 'Delivered',
        previewText: `Congratulations ${item.parentName}! Admission for ${item.studentName} in ${item.grade} has been approved by Lakshaya School Administration.`,
      });
    }
    if (!id.startsWith('INQ-LOCAL-')) push({ method: 'PATCH', path: `/inquiries/${encodeURIComponent(id)}`, body: { status, adminNotes } });
    emitChange();
    return item;
  },

  // ---------- Alumni ----------
  getAlumni: (): AlumniMember[] => loadFromStorage(STORAGE_KEYS.ALUMNI, SEED_ALUMNI),

  /** Throws `Error('duplicate')` when the email is already registered. */
  registerAlumni: async (alumniData: NewAlumni): Promise<AlumniMember> => {
    try {
      const rec = await api<AlumniMember>('POST', '/alumni', alumniData);
      saveToStorage(STORAGE_KEYS.ALUMNI, [rec, ...DataService.getAlumni().filter((a) => a.id !== rec.id)]);
      emitChange();
      scheduleSync();
      return rec;
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) throw new Error('duplicate');
      if (!isNetworkError(err)) throw err;
    }
    const local: AlumniMember = { ...alumniData, id: `ALM-LOCAL-${Date.now().toString(36).toUpperCase()}`, status: 'pending', submittedAt: new Date().toISOString() };
    saveToStorage(STORAGE_KEYS.ALUMNI, [local, ...DataService.getAlumni()]);
    saveToStorage(STORAGE_KEYS.OUTBOX, [...readOutbox(), { method: 'POST', path: '/alumni', body: alumniData }]);
    emitChange();
    return local;
  },

  approveAlumni: (id: string): AlumniMember | null => DataService.setAlumniStatus(id, 'verified'),
  rejectAlumni: (id: string): AlumniMember | null => DataService.setAlumniStatus(id, 'rejected'),

  setAlumniStatus: (id: string, status: AlumniMember['status']): AlumniMember | null => {
    const list = DataService.getAlumni();
    const al = list.find((a) => a.id === id);
    if (!al) return null;
    const was = al.status;
    al.status = status;
    if (status === 'verified') al.verifiedAt = new Date().toISOString();
    saveToStorage(STORAGE_KEYS.ALUMNI, list);
    if (status === 'verified' && was !== 'verified') {
      logLocal({
        recipient: `${al.phone || al.email} (${al.fullName})`,
        channel: 'whatsapp',
        template: 'alumni_verification_approved',
        status: 'Delivered',
        previewText: `Great news ${al.fullName}! Your Lakshaya alumni profile is now verified and listed in the alumni directory.`,
      });
    }
    if (!id.startsWith('ALM-LOCAL-')) push({ method: 'PATCH', path: `/alumni/${encodeURIComponent(id)}/status`, body: { status } });
    emitChange();
    return al;
  },

  // ---------- Alumni events ----------
  getAlumniEvents: (): AlumniEvent[] => loadFromStorage(STORAGE_KEYS.EVENTS, SEED_EVENTS),

  createAlumniEvent: (event: Omit<AlumniEvent, 'id' | 'rsvps'>): AlumniEvent => {
    const created: AlumniEvent = { ...event, id: `EVT-${Date.now().toString(36).toUpperCase()}`, rsvps: [] };
    const events = [...DataService.getAlumniEvents(), created].sort((x, y) => x.date.localeCompare(y.date));
    saveToStorage(STORAGE_KEYS.EVENTS, events);
    // The backend keeps our id, so later deletes/RSVPs line up.
    push({ method: 'POST', path: '/events', body: { ...event, id: created.id } });
    emitChange();
    return created;
  },

  deleteAlumniEvent: (eventId: string): void => {
    saveToStorage(STORAGE_KEYS.EVENTS, DataService.getAlumniEvents().filter((e) => e.id !== eventId));
    push({ method: 'DELETE', path: `/events/${encodeURIComponent(eventId)}` });
    emitChange();
  },

  /** Records an RSVP; returns false when this email has already responded. */
  rsvpEvent: (eventId: string, rsvp: Omit<AlumniRsvp, 'at'>): boolean => {
    const events = DataService.getAlumniEvents();
    const ev = events.find((e) => e.id === eventId);
    if (!ev) return false;
    const email = rsvp.email.trim().toLowerCase();
    if (ev.rsvps.some((r) => r.email === email)) return false;
    ev.rsvps.push({ ...rsvp, email, at: new Date().toISOString() });
    saveToStorage(STORAGE_KEYS.EVENTS, events);
    push({ method: 'POST', path: `/events/${encodeURIComponent(eventId)}/rsvp`, body: { ...rsvp, email } });
    emitChange();
    return true;
  },

  // ---------- Results ----------
  getResults: (): StudentResult[] => loadFromStorage(STORAGE_KEYS.RESULTS, SEED_RESULTS),

  /** Offline lookup in the cached results. Prefer `searchResult`. */
  findResultByRoll: (rollNo: string, dob?: string): StudentResult | null => {
    const roll = rollNo.trim().toUpperCase();
    return DataService.getResults().find((r) => r.rollNo.toUpperCase() === roll && (!dob?.trim() || r.dob === dob.trim())) || null;
  },

  /** Asks the backend (always up to date); falls back to the cache when offline. */
  searchResult: async (rollNo: string, dob?: string): Promise<StudentResult | null> => {
    const qs = new URLSearchParams({ roll_no: rollNo.trim() });
    if (dob?.trim()) qs.set('dob', dob.trim());
    try {
      return await api<StudentResult>('GET', `/results/search?${qs}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      return DataService.findResultByRoll(rollNo, dob);
    }
  },

  saveResult: (result: StudentResult): void => {
    const results = DataService.getResults();
    const idx = results.findIndex((r) => r.rollNo.toUpperCase() === result.rollNo.toUpperCase());
    if (idx !== -1) results[idx] = result;
    else results.unshift(result);
    saveToStorage(STORAGE_KEYS.RESULTS, results);
    push({ method: 'PUT', path: `/results/${encodeURIComponent(result.rollNo)}`, body: result });
    emitChange();
  },

  // ---------- Notifications ----------
  getNotificationLogs: (): NotificationLog[] => loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, SEED_NOTIFICATION_LOGS),

  /** Sends a message through the backend (WhatsApp / email) and logs it. */
  recordNotification: (log: Omit<NotificationLog, 'id' | 'timestamp'>): NotificationLog => {
    const entry = logLocal(log);
    push({ method: 'POST', path: '/notifications/send', body: { recipient: log.recipient, channel: log.channel, template: log.template, message: log.previewText } });
    emitChange();
    return entry;
  },

  getConfig: (): NotificationConfig => loadFromStorage(STORAGE_KEYS.CONFIG, DEFAULT_CONFIG),

  saveConfig: (config: NotificationConfig): void => {
    saveToStorage(STORAGE_KEYS.CONFIG, config);
    push({ method: 'PUT', path: '/settings/notifications', body: config });
    emitChange();
  },
};
