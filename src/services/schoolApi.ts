/*
 * SHARED FILE: identical copies live in lakshaya-school (Vite) and lakshaya-landing (Next.js).
 * Edit it in lakshaya-school, then run `npm run sync:shared` there to copy it across.
 *
 * Typed calls to lakshya-backend (/api/v1). Shapes mirror the backend DTOs.
 */
import { api, downloadFile, setToken, refreshSession, type Audience, type Page } from './api';

export type ID = string;

// ── Shared shapes ─────────────────────────────────────────────────────────
export type InquiryType = 'admission' | 'contact' | 'brochure';
export type InquiryStatus = 'new' | 'in_progress' | 'closed';
export type AlumniStatus = 'pending' | 'approved' | 'rejected' | 'blocked';
export type PublishStatus = 'draft' | 'published';

export interface StaffRef {
  id: ID;
  name: string;
}

export interface Inquiry {
  id: ID;
  type: InquiryType;
  name: string;
  email: string | null;
  phone: string | null;
  grade: string | null;
  studentName: string | null;
  subject: string | null;
  message: string;
  source: string | null;
  status: InquiryStatus;
  assignedTo: StaffRef | null;
  notes: { text: string; at: string; by: StaffRef | null }[];
  createdAt: string;
}

export interface NewInquiry {
  type: InquiryType;
  /** Parent / guardian (or visitor) name */
  name: string;
  email?: string;
  phone?: string;
  grade?: string;
  studentName?: string;
  subject?: string;
  message?: string;
  /** Page or form the inquiry came from */
  source?: string;
}

export interface Alumnus {
  id: ID;
  name: string;
  email: string;
  phone: string | null;
  batchYear: number;
  lastClass: string | null;
  city: string | null;
  country: string | null;
  profession: string | null;
  organization: string | null;
  linkedin: string | null;
  achievements: string;
  bio: string;
  hasPhoto: boolean;
  emailVerified: boolean;
  status: AlumniStatus;
  approvedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface AlumniRegistration {
  name: string;
  email: string;
  password: string;
  phone?: string;
  batchYear: number;
  lastClass?: string;
  city?: string;
  country?: string;
  profession?: string;
  organization?: string;
  linkedin?: string;
}

export interface DirectoryEntry {
  id: ID;
  name: string;
  batchYear: number;
  lastClass: string | null;
  profession: string | null;
  organization: string | null;
  linkedin: string | null;
  bio: string;
  achievements: string;
  city: string | null;
  country: string | null;
  email: string | null;
  phone: string | null;
}

export interface AlumniEvent {
  id: ID;
  title: string;
  description: string;
  startAt: string;
  endAt: string | null;
  venue: string | null;
  onlineLink: string | null;
  coverImage: string | null;
  capacity: number | null;
  registeredCount: number;
  registrationOpen: boolean;
  batchYears: number[];
  status: PublishStatus;
  /** Only in the alumni portal list */
  myRegistration?: { status: string; guests: number } | null;
}

export interface AlumniEventInput {
  title: string;
  description?: string;
  startAt: string;
  endAt?: string | null;
  venue?: string;
  onlineLink?: string;
  capacity?: number | null;
  registrationOpen?: boolean;
  batchYears?: number[];
  status?: PublishStatus;
}

export interface EventRegistration {
  id?: ID;
  alumni?: { id: ID; name: string; email?: string; batchYear?: number } | null;
  name?: string;
  email?: string;
  batchYear?: number;
  guests: number;
  note?: string | null;
  status: string;
  createdAt?: string;
  at?: string;
}

export interface Story {
  id: ID;
  title: string;
  slug?: string;
  body?: string;
  image?: string | null;
  featured?: boolean;
  alumni?: { name: string; batchYear?: number } | null;
}

export interface Me {
  id: ID;
  type: Audience;
  name: string;
  email?: string;
  role?: { id: ID; name: string; label: string };
  permissions?: string[];
  twoFactorEnabled?: boolean;
  batchYear?: number;
  status?: string;
}

export interface Dashboard {
  counts: {
    students: number;
    staff: number;
    alumniPending: number;
    inquiriesNew: number;
    lcOpen: number;
    appointmentsToday: number;
    appointmentRequests: number;
    emailsFailed7d: number;
    applicationsNew: number;
  };
  /** `by` = staff member's name, or the actor type (e.g. "alumni", "system"). */
  recentActivity: { action: string; entity?: string; entityId?: ID | null; by?: string; at?: string }[];
}

export interface EmailLog {
  id: ID;
  to: string;
  subject?: string;
  templateKey?: string;
  status: string;
  error?: string | null;
  createdAt: string;
  sentAt?: string | null;
}

export interface ResultSubject {
  name: string;
  code?: string;
  maxMarks?: number;
  marks?: number | null;
  grade?: string;
  remark?: string;
}

export interface StudentResult {
  id: ID;
  exam: { id: ID; name: string | null };
  class: { id: ID; name: string | null };
  division: string | null;
  subjects: ResultSubject[];
  totals: { total?: number; max?: number; percentage?: number; grade?: string; rank?: number; result?: string };
  attendance: { present?: number; total?: number } | null;
  teacherRemark: string | null;
  status: string;
  publishedAt: string | null;
  refNo: string | null;
  pdfReady: boolean;
  academicYear?: string | null;
}

/** What the public check of a result card / leaving certificate returns (name is partly masked). */
export interface VerifiedDocument {
  documentType: 'result' | 'leaving_certificate' | string;
  valid: boolean;
  status: 'valid' | 'withdrawn' | 'superseded' | string;
  refNo: string;
  studentName: string;
  className?: string | null;
  title?: string;
  issuedOn?: string | null;
}

/** Login can need a second step (emailed code) when 2FA is on. */
export type LoginResult = { signedIn: true; user: Me } | { signedIn: false; challengeId: string; expiresIn?: number };

type Session = { accessToken?: string; user?: Me; twoFactorRequired?: boolean; challengeId?: string; expiresIn?: number };

function finish(aud: Audience, s: Session): LoginResult {
  if (s.accessToken && s.user) {
    setToken(aud, s.accessToken);
    return { signedIn: true, user: s.user };
  }
  return { signedIn: false, challengeId: String(s.challengeId), expiresIn: s.expiresIn };
}

// ── Public website ─────────────────────────────────────────────────────────
export const publicApi = {
  submitInquiry: (data: NewInquiry) => api.post<{ id: ID; message: string }>('/public/inquiries', data),
  subscribe: (email: string, source?: string) => api.post<{ message?: string }>('/public/subscribe', { email, source }),
  alumniStories: () => api.get<Story[]>('/public/alumni-stories'),
  /** Check a printed result card / leaving certificate (reference number + date of birth). */
  verifyDocument: (refNo: string, dob: string) => api.post<VerifiedDocument>('/public/verify', { refNo, dob }),
};

// ── Sessions (all audiences) ───────────────────────────────────────────────
export const auth = {
  staffLogin: async (email: string, password: string) => finish('staff', await api.post<Session>('/auth/staff/login', { email, password })),
  staffVerifyCode: async (challengeId: string, code: string) => finish('staff', await api.post<Session>('/auth/staff/verify-otp', { challengeId, code })),

  alumniRegister: (data: AlumniRegistration) => api.post<{ challengeId: string; expiresIn?: number; message: string }>('/auth/alumni/register', data),
  alumniVerifyEmail: (challengeId: string, code: string) => api.post<{ message: string }>('/auth/alumni/verify-email', { challengeId, code }),
  alumniResendCode: (email: string) => api.post<{ challengeId: string; message: string }>('/auth/alumni/resend-verification', { email }),
  alumniLogin: async (email: string, password: string) => finish('alumni', await api.post<Session>('/auth/alumni/login', { email, password })),

  studentFirstLogin: (admissionNo: string, dob: string) => api.post<{ setupToken?: string; challengeId?: string; message?: string }>('/auth/student/first-login', { admissionNo, dob }),
  studentSetPassword: async (setupToken: string, password: string) => finish('student', await api.post<Session>('/auth/student/set-password', { setupToken, password })),
  studentLogin: async (admissionNo: string, password: string) => finish('student', await api.post<Session>('/auth/student/login', { admissionNo, password })),

  forgotPassword: (identifier: string) => api.post<{ message: string }>('/auth/forgot-password', { identifier }),

  /**
   * Restore a session after a page reload (refresh cookie → token → profile).
   * The browser holds ONE refresh cookie for whoever logged in last, so a staff session must not
   * be taken for a student / alumni one: the account type has to match.
   */
  restore: async (aud: Audience): Promise<Me | null> => {
    if (!(await refreshSession(aud))) return null;
    try {
      const me = await api.get<Me>('/auth/me', { auth: aud });
      if (me?.type && me.type !== aud) {
        setToken(aud, null);
        return null;
      }
      return me;
    } catch {
      setToken(aud, null);
      return null;
    }
  },
  logout: async (aud: Audience) => {
    try {
      await api.post('/auth/logout');
    } finally {
      setToken(aud, null);
    }
  },
};

// ── Staff: admin console ───────────────────────────────────────────────────
const staff = { auth: 'staff' as const };

export const adminApi = {
  dashboard: () => api.get<Dashboard>('/admin/dashboard', staff),

  inquiries: (q: { page?: number; limit?: number; type?: InquiryType; status?: InquiryStatus; q?: string } = {}) =>
    api.page<Inquiry>('/admin/inquiries', { ...staff, query: { limit: 20, ...q } }),
  inquiry: (id: ID) => api.get<Inquiry>(`/admin/inquiries/${id}`, staff),
  setInquiryStatus: (id: ID, status: InquiryStatus) => api.patch<Inquiry>(`/admin/inquiries/${id}`, { status }, staff),
  addInquiryNote: (id: ID, text: string) => api.post<Inquiry>(`/admin/inquiries/${id}/notes`, { text }, staff),
  deleteInquiry: (id: ID) => api.del(`/admin/inquiries/${id}`, staff),
  exportInquiries: (q: { type?: InquiryType; status?: InquiryStatus; q?: string } = {}) =>
    downloadFile('/admin/inquiries/export', `inquiries-${new Date().toISOString().slice(0, 10)}.xlsx`, q),

  alumni: (q: { page?: number; limit?: number; status?: AlumniStatus; batchYear?: number; q?: string } = {}) =>
    api.page<Alumnus>('/admin/alumni', { ...staff, query: { limit: 24, ...q } }),
  approveAlumni: (id: ID) => api.post<Alumnus>(`/admin/alumni/${id}/approve`, undefined, staff),
  rejectAlumni: (id: ID, reason?: string) => api.post<Alumnus>(`/admin/alumni/${id}/reject`, reason ? { reason } : {}, staff),
  setAlumniStatus: (id: ID, status: 'approved' | 'blocked') => api.patch<Alumnus>(`/admin/alumni/${id}`, { status }, staff),
  exportAlumni: (q: { status?: AlumniStatus } = {}) => downloadFile('/admin/alumni/export', `alumni-${new Date().toISOString().slice(0, 10)}.xlsx`, q),

  alumniEvents: () => api.get<AlumniEvent[]>('/admin/alumni-events', staff),
  createAlumniEvent: (data: AlumniEventInput) => api.post<AlumniEvent>('/admin/alumni-events', data, staff),
  updateAlumniEvent: (id: ID, data: Partial<AlumniEventInput>) => api.patch<AlumniEvent>(`/admin/alumni-events/${id}`, data, staff),
  deleteAlumniEvent: (id: ID) => api.del(`/admin/alumni-events/${id}`, staff),
  eventRegistrations: (id: ID) => api.get<EventRegistration[]>(`/admin/alumni-events/${id}/registrations`, staff),

  emailLogs: (q: { page?: number; limit?: number; status?: string; q?: string } = {}) =>
    api.page<EmailLog>('/admin/email-logs', { ...staff, query: { limit: 25, ...q } }),
};

// ── Alumni portal (approved alumni) ────────────────────────────────────────
const alumni = { auth: 'alumni' as const };

export const alumniApi = {
  profile: () => api.get<Alumnus>('/alumni/profile', alumni),
  directory: (q: { page?: number; limit?: number; batch?: number; city?: string; profession?: string; q?: string } = {}) =>
    api.page<DirectoryEntry>('/alumni/directory', { ...alumni, query: { limit: 24, ...q } }),
  events: () => api.get<AlumniEvent[]>('/alumni/events', alumni),
  registerForEvent: (id: ID, guests = 0, note?: string) => api.post(`/alumni/events/${id}/register`, { guests, ...(note ? { note } : {}) }, alumni),
  cancelRegistration: (id: ID) => api.del(`/alumni/events/${id}/register`, alumni),
  stories: () => api.get<Story[]>('/alumni/stories', alumni),
};

// ── Student / parent portal ────────────────────────────────────────────────
const student = { auth: 'student' as const };

export const studentApi = {
  results: () => api.get<StudentResult[]>('/student/results', student),
  downloadResult: (id: ID) => api.get<{ url: string; expiresIn: number; refNo: string }>(`/student/results/${id}/download`, student),
};

export type { Page };
