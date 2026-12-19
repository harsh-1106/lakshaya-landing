/*
 * SHARED FILE: identical copies live in lakshaya-school (Vite) and lakshaya-landing (Next.js).
 * Edit it in lakshaya-school, then run `npm run sync:shared` there to copy it across.
 *
 * Typed calls to lakshya-backend (/api/v1). Shapes mirror the backend DTOs.
 */
import { api, downloadFile, setToken, hasToken, refreshSession, type Audience, type Page } from './api';
import type { Album, AlbumItem, Appointment, FileRef, Host, Post, Slots } from './contentApi';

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

export interface AlumniPrivacy {
  showEmail: boolean;
  showPhone: boolean;
  showCity: boolean;
  inDirectory: boolean;
}
export interface AlumniInterests {
  mentorship: boolean;
  donation: boolean;
  volunteering: boolean;
}
/** The logged-in alumnus's own record. */
export type AlumniProfile = Omit<Alumnus, 'status' | 'rejectionReason'> & {
  privacy?: Partial<AlumniPrivacy>;
  interests?: Partial<AlumniInterests>;
  announcements: boolean;
};
export interface AlumniProfileInput {
  phone?: string | null;
  city?: string;
  country?: string;
  profession?: string;
  organization?: string;
  linkedin?: string | null;
  achievements?: string;
  bio?: string;
  privacy?: Partial<AlumniPrivacy>;
  interests?: Partial<AlumniInterests>;
  announcements?: boolean;
}

export type PledgeType = 'donation' | 'mentorship';
export type PledgeStatus = 'new' | 'contacted' | 'closed';
/** An alumnus's offer to mentor or donate. */
export interface Pledge {
  id: ID;
  type: PledgeType;
  message: string;
  amountRange: string | null;
  areas: string[];
  availability: string | null;
  status: PledgeStatus;
  createdAt: string;
  /** Admin list only */
  alumni?: { id: ID; name: string; email: string; phone: string | null; batchYear: number } | null;
  staffNote?: string | null;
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
  hasPhoto?: boolean;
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
  coverImage: FileRef | null;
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
  image?: FileRef | null;
  featured?: boolean;
  alumni?: { id?: ID; name: string; batchYear?: number } | null;
  /** Admin list only */
  showOnPublicSite?: boolean;
  status?: PublishStatus;
  publishedAt?: string | null;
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

export interface StudentEnrollment {
  academicYear: { id: ID; label: string | null };
  class: { id: ID; name: string | null };
  division: string | null;
  rollNo: string | null;
}
export type GuardianRelation = 'father' | 'mother' | 'guardian' | 'other';
export interface StudentProfile {
  id: ID;
  admissionNo: string;
  grNo: string | null;
  name: string;
  dob: string | null;
  gender: string | null;
  admissionDate: string | null;
  current: StudentEnrollment | null;
  guardians: { relation: GuardianRelation; name: string; email: string | null; phone: string | null; isPrimary?: boolean; emailVerified?: boolean }[];
  status: string;
  communicationPrefs?: { announcements?: boolean };
}
export interface StudentCertificate {
  id: ID;
  academicYear: string | null;
  status: 'requested' | 'under_review' | 'approved' | 'issued' | 'rejected' | 'superseded';
  serialNo: string | null;
  request: { requestedAt: string; reason: string } | null;
  issuedAt: string | null;
  rejectionReason: string | null;
  pdfReady: boolean;
  createdAt: string;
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

/** Same rule as the backend. Returns a message, or '' when the password is fine. */
export const PASSWORD_HINT = 'At least 10 characters, with a letter and a number.';
export function passwordProblem(p: string) {
  if (p.length < 10) return 'Use at least 10 characters.';
  if (!/[A-Za-z]/.test(p)) return 'Include at least one letter.';
  if (!/\d/.test(p)) return 'Include at least one number.';
  return '';
}

// ── Public website ─────────────────────────────────────────────────────────
export const publicApi = {
  submitInquiry: (data: NewInquiry) => api.post<{ id: ID; message: string }>('/public/inquiries', data),
  subscribe: (email: string, source?: string) => api.post<{ message?: string }>('/public/subscribe', { email, source }),
  alumniStories: () => api.get<Story[]>('/public/alumni-stories'),
  /** Check a printed result card / leaving certificate (reference number + date of birth). */
  verifyDocument: (refNo: string, dob: string) => api.post<VerifiedDocument>('/public/verify', { refNo, dob }),
  /** The QR code on a printed document carries this token. */
  verifyByToken: (token: string) => api.get<VerifiedDocument>(`/public/verify/${encodeURIComponent(token)}`),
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

  /** identifier = email (staff, alumni) or admission number (student). Always answers the same message. */
  forgotPassword: (accountType: 'staff' | 'student' | 'alumni', identifier: string) => api.post<{ message: string }>('/auth/forgot-password', { accountType, identifier }),
  resetPassword: (token: string, password: string) => api.post<{ message: string }>('/auth/reset-password', { token, password }),

  /**
   * Restore a session after a page reload (refresh cookie → token → profile).
   * The browser holds ONE refresh cookie for whoever logged in last, so a staff session must not
   * be taken for a student / alumni one: the account type has to match.
   */
  restore: async (aud: Audience): Promise<Me | null> => {
    // Already logged in on this page load: no need to renew the session on every page change.
    if (!hasToken(aud) && !(await refreshSession(aud))) return null;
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

  /** Own account (any staff member). */
  changeMyPassword: (currentPassword: string, newPassword: string) => api.post<{ message?: string }>('/admin/me/change-password', { currentPassword, newPassword }, staff),

  emailLogs: (q: { page?: number; limit?: number; status?: string; to?: string } = {}) =>
    api.page<EmailLog>('/admin/email-logs', { ...staff, query: { limit: 25, ...q } }),
};

// ── Alumni portal (approved alumni) ────────────────────────────────────────
const alumni = { auth: 'alumni' as const };

export const alumniApi = {
  profile: () => api.get<AlumniProfile>('/alumni/profile', alumni),
  updateProfile: (data: AlumniProfileInput) => api.patch<AlumniProfile>('/alumni/profile', data, alumni),
  uploadPhoto: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post<{ url: string }>('/alumni/profile/photo', fd, alumni);
  },
  myPhoto: () => api.get<{ url: string }>('/alumni/profile/photo', alumni),
  memberPhoto: (id: ID) => api.get<{ url: string }>(`/alumni/directory/${id}/photo`, alumni),
  news: () => api.get<Post[]>('/alumni/news', alumni),
  gallery: () => api.get<Album[]>('/alumni/gallery', alumni),
  album: (slug: string) => api.get<Album & { items: AlbumItem[] }>(`/alumni/gallery/${slug}`, alumni),
  pledges: () => api.get<Pledge[]>('/alumni/pledges', alumni),
  createPledge: (data: { type: PledgeType; message?: string; amountRange?: string; areas?: string[]; availability?: string }) => api.post<Pledge>('/alumni/pledges', data, alumni),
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

  profile: () => api.get<StudentProfile>('/student/profile', student),
  updateContacts: (guardians: { relation: GuardianRelation; email?: string | null; phone?: string | null }[]) => api.patch<StudentProfile>('/student/profile', { guardians }, student),
  changePassword: (currentPassword: string, newPassword: string) => api.post<{ message: string }>('/student/change-password', { currentPassword, newPassword }, student),
  setAnnouncements: (announcements: boolean) => api.patch<{ announcements: boolean }>('/student/preferences', { announcements }, student),

  certificates: () => api.get<StudentCertificate[]>('/student/certificates', student),
  requestCertificate: (reason: string) => api.post<StudentCertificate>('/student/certificates/request', { reason }, student),
  downloadCertificate: (id: ID) => api.get<{ url: string }>(`/student/certificates/${id}/download`, student),

  appointments: () => api.get<Appointment[]>('/student/appointments', student),
  hosts: () => api.get<Host[]>('/student/appointments/hosts', student),
  slots: (hostId: ID, date: string) => api.get<Slots>(`/student/appointments/hosts/${hostId}/slots`, { ...student, query: { date } }),
  bookAppointment: (data: { hostId: ID; startAt: string; purpose: string; message?: string; mode?: 'in_person' | 'online' }) => api.post<Appointment>('/student/appointments', data, student),
  cancelAppointment: (id: ID, reason: string) => api.post<Appointment>(`/student/appointments/${id}/cancel`, { reason }, student),
  acceptNewTime: (id: ID) => api.post<Appointment>(`/student/appointments/${id}/accept-proposal`, undefined, student),
  calendarFile: (id: ID) => downloadFile(`/student/appointments/${id}/ics`, 'appointment.ics', undefined, 'student'),
};

export type { Page };
