/*
 * SHARED FILE: identical copies live in lakshaya-school (Vite) and lakshaya-landing (Next.js).
 * Edit it in lakshaya-school, then run `npm run sync:shared` there to copy it across.
 *
 * Website content (news, calendar, gallery, people, careers) and campus-visit booking
 * on lakshya-backend. Public reads need no login; admin calls use the staff token.
 */
import { api, setToken, type Page } from './api';
import type { ID, PublishStatus } from './schoolApi';

// ── Shapes ────────────────────────────────────────────────────────────────
export interface FileRef {
  id: ID;
  url: string;
  thumbUrl: string;
  mediumUrl: string;
  mime: string;
  width: number | null;
  height: number | null;
  name: string | null;
  size: number;
}

export type PostType = 'news' | 'achievement' | 'circular' | 'highlight' | 'focus_on' | 'activity_schedule' | 'food_menu';

export interface Post {
  id: ID;
  type: PostType;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImage: FileRef | null;
  category: string | null;
  year: number | null;
  tags: string[];
  attachments: FileRef[];
  link: string | null;
  status: PublishStatus;
  publishedAt: string | null;
  pinned: boolean;
  createdAt: string;
}

export interface PostInput {
  type: PostType;
  title: string;
  excerpt?: string;
  body?: string;
  coverImage?: ID | null;
  category?: string;
  year?: number;
  tags?: string[];
  attachments?: ID[];
  link?: string;
  status?: PublishStatus;
  publishedAt?: string;
  pinned?: boolean;
}

export type EventCategory = 'holiday' | 'exam' | 'event' | 'ptm';
export type EventAudience = 'public' | 'students' | 'alumni';

export interface CalEvent {
  id: ID;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  allDay: boolean;
  category: EventCategory;
  location: string | null;
  coverImage: FileRef | null;
  isHighlight: boolean;
  audience: EventAudience;
  status: PublishStatus;
}

export interface CalEventInput {
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  allDay?: boolean;
  category?: EventCategory;
  location?: string;
  isHighlight?: boolean;
  audience?: EventAudience;
  status?: PublishStatus;
}

export interface Album {
  id: ID;
  title: string;
  slug: string;
  description: string;
  year: number;
  eventDate: string | null;
  cover: FileRef | null;
  mediaCount: number;
  forAlumni: boolean;
  status: PublishStatus;
  createdAt: string;
}

export interface AlbumItem {
  id: ID;
  type: 'image' | 'video';
  albumId: ID | null;
  file: FileRef | null;
  youtubeId: string | null;
  title: string;
  caption: string;
  order: number;
}

export type PersonType = 'faculty' | 'advisory' | 'management' | 'founder';

export interface Person {
  id: ID;
  type: PersonType;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  experience: string;
  photo: FileRef | null;
  bio: string;
  message: string;
  order: number;
  active: boolean;
}

export interface PersonInput {
  type: PersonType;
  name: string;
  designation?: string;
  department?: string;
  qualification?: string;
  experience?: string;
  photoFileId?: ID | null;
  bio?: string;
  order?: number;
  active?: boolean;
}

export interface Job {
  id: ID;
  title: string;
  department: string;
  employmentType: string;
  description: string;
  qualifications: string;
  experience: string;
  openings: number;
  lastDate: string | null;
  status: 'open' | 'closed' | 'draft';
  createdAt: string;
}

export type JobInput = Partial<Omit<Job, 'id' | 'createdAt'>> & { title: string };

export interface Application {
  id: ID;
  job?: { id: ID; title: string } | null;
  jobId?: ID;
  name: string;
  email: string;
  phone: string;
  experience?: string | null;
  currentOrganization?: string | null;
  coverLetter?: string | null;
  status: 'new' | 'shortlisted' | 'rejected' | 'hired';
  notes?: string | null;
  createdAt: string;
}

export interface Home {
  banners: unknown[];
  highlights: Post[];
  focusOn: Post[];
  latestNews: Post[];
  achievements: Post[];
  upcomingEvents: CalEvent[];
  latestAlbums: Album[];
  fastFacts: { label?: string; value?: string }[];
}

// ── Campus visits (appointments) ─────────────────────────────────────────
export interface WeeklyHours {
  day: number; // 0 = Sunday
  start: string; // HH:mm
  end: string;
}

export interface Host {
  id: ID;
  type: 'person' | 'department';
  name: string;
  description: string;
  weeklyHours: WeeklyHours[];
  slotMinutes: number;
  bufferMinutes: number;
  minNoticeHours: number;
  maxDaysAhead: number;
  allowedBookers: ('student' | 'visitor')[];
  purposes: string[];
  meetingMode: 'in_person' | 'online' | 'both';
  location: string | null;
  requiresApproval: boolean;
  active?: boolean;
  dailyLimit?: number | null;
  email?: string | null;
}

export type HostInput = Omit<Host, 'id'>;

export interface Slots {
  date: string;
  slotMinutes: number;
  reason: string | null;
  slots: { startAt: string; endAt: string }[];
}

export type AppointmentStatus = 'requested' | 'proposed' | 'approved' | 'rescheduled' | 'cancelled' | 'rejected' | 'completed' | 'no_show';

export interface Appointment {
  id: ID;
  host: { id: ID; name: string | null; location: string | null };
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  statusLabel: string;
  bookedBy: { type: string; name: string; email?: string; phone?: string };
  purpose: string;
  message: string | null;
  mode: 'in_person' | 'online';
  meetingLink: string | null;
  internalNotes?: string | null;
  /** The school suggested another time (status "proposed"). */
  proposedSlot?: { startAt: string; endAt?: string } | null;
  cancelReason?: string | null;
  createdAt: string;
}

// ── Site settings, disclosures, pages, menus ──────────────────────────────
export interface SiteInfo {
  school?: { name?: string; shortName?: string; affiliation?: string; motto?: string; vision?: string; mission?: string };
  contact?: { email?: string; phones?: string[]; address?: string; mapEmbedUrl?: string; officeHours?: string };
  social?: { facebook?: string; instagram?: string; youtube?: string; linkedin?: string; x?: string; whatsappNumber?: string };
  brochureFile?: { id: ID; url: string | null } | null;
}

export interface DisclosureSection {
  section: string;
  items: { id: ID; title: string; value: string | null; file: FileRef | null }[];
}

export type PageSection = 'about' | 'policies' | 'curriculum' | 'facilities' | 'admissions' | 'custom';
export type PageBlock =
  | { type: 'richText'; data: { html: string } }
  | { type: 'image'; data: { fileId: ID; alt?: string; caption?: string } }
  | { type: 'gallery'; data: { fileIds?: ID[]; albumId?: ID } }
  | { type: 'cards'; data: { title?: string; items: { title: string; text?: string; fileId?: ID; link?: string }[] } }
  | { type: 'faq'; data: { items: { question: string; answer: string }[] } }
  | { type: 'download'; data: { items: { title: string; fileId: ID }[] } }
  | { type: 'video'; data: { youtubeId?: string; youtube?: string; title?: string } }
  | { type: 'cta'; data: { title: string; text?: string; buttonLabel: string; link: string } };

export interface SitePage {
  id: ID;
  slug: string;
  title: string;
  section: PageSection;
  blocks: PageBlock[];
  /** File id → public URLs, for the ids used in blocks. */
  files: Record<string, FileRef | null>;
  seo: { metaTitle?: string; metaDescription?: string };
  status: PublishStatus;
  order: number;
  updatedAt: string;
}

export interface MenuLink {
  label: string;
  url: string | null;
  openInNewTab: boolean;
  children: MenuLink[];
}

// ── Public website ────────────────────────────────────────────────────────
export const siteApi = {
  home: () => api.get<Home>('/public/home'),
  posts: (q: { type: PostType; year?: number; category?: string; page?: number; limit?: number }) => api.page<Post>('/public/posts', { query: q }),
  post: (type: PostType, slug: string) => api.get<Post>(`/public/posts/${type}/${slug}`),
  /** Calendar events between two dates (max one year). */
  events: (from: Date, to: Date, category?: EventCategory) => api.get<CalEvent[]>('/public/events', { query: { from: from.toISOString(), to: to.toISOString(), category } }),
  albums: (q: { year?: number; page?: number; limit?: number } = {}) => api.page<Album>('/public/albums', { query: { limit: 24, ...q } }),
  album: (slug: string) => api.get<Album & { items: AlbumItem[] }>(`/public/albums/${slug}`),
  people: (type?: PersonType) => api.get<Person[]>('/public/people', { query: { type } }),
  jobs: () => api.get<Job[]>('/public/jobs'),
  settings: () => api.get<SiteInfo>('/public/settings'),
  videos: () => api.get<AlbumItem[]>('/public/videos'),
  disclosures: () => api.get<DisclosureSection[]>('/public/disclosures'),
  page: (slug: string) => api.get<SitePage>(`/public/pages/${slug}`),
  menu: (location: 'header' | 'footer' | 'quick_links') => api.get<{ location: string; items: MenuLink[] }>(`/public/menus/${location}`),
  /** Multipart: name, email, phone, experience?, currentOrganization?, coverLetter?, resume (PDF/DOC). */
  applyForJob: (jobId: ID, form: FormData) => api.post<{ id: ID; message: string }>(`/public/jobs/${jobId}/apply`, form),

  visitHosts: () => api.get<Host[]>('/public/appointments/hosts'),
  visitSlots: (hostId: ID, date: string) => api.get<Slots>(`/public/appointments/hosts/${hostId}/slots`, { query: { date } }),
  /** Step 1: email a code to the visitor. */
  visitorRequestCode: (email: string, name?: string) => api.post<{ challengeId: string; expiresIn?: number; message?: string }>('/auth/visitor/otp/request', { email, ...(name ? { name } : {}) }),
  /** Step 2: the code gives a short-lived visitor token used for the booking. */
  visitorVerifyCode: async (challengeId: string, code: string) => {
    const r = await api.post<{ visitorToken: string; expiresIn: number; email: string }>('/auth/visitor/otp/verify', { challengeId, code });
    setToken('visitor', r.visitorToken);
    return r;
  },
  bookVisit: (data: { hostId: ID; startAt: string; purpose: string; message?: string; name: string; phone?: string; mode?: 'in_person' | 'online' }) =>
    api.post<Appointment>('/public/appointments', data, { auth: 'visitor' }),
};

// ── Admin console ─────────────────────────────────────────────────────────
const staff = { auth: 'staff' as const };

export const contentAdmin = {
  /** Upload an image/document; returns the public file (use its id in content). */
  upload: (file: File, folder: 'gallery' | 'posts' | 'people' | 'documents' | 'media' | 'pages' = 'media') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    return api.post<FileRef>('/admin/uploads', fd, staff);
  },

  posts: (q: { type?: PostType; status?: PublishStatus; q?: string; page?: number; limit?: number } = {}) => api.page<Post>('/admin/posts', { ...staff, query: { limit: 20, ...q } }),
  createPost: (d: PostInput) => api.post<Post>('/admin/posts', d, staff),
  updatePost: (id: ID, d: Partial<Omit<PostInput, 'type'>>) => api.patch<Post>(`/admin/posts/${id}`, d, staff),
  deletePost: (id: ID) => api.del(`/admin/posts/${id}`, staff),

  events: (q: { from?: string; to?: string; category?: EventCategory; page?: number; limit?: number } = {}) => api.page<CalEvent>('/admin/events', { ...staff, query: { limit: 100, ...q } }),
  createEvent: (d: CalEventInput) => api.post<CalEvent>('/admin/events', d, staff),
  updateEvent: (id: ID, d: Partial<CalEventInput>) => api.patch<CalEvent>(`/admin/events/${id}`, d, staff),
  deleteEvent: (id: ID) => api.del(`/admin/events/${id}`, staff),

  albums: (q: { page?: number; limit?: number; q?: string } = {}) => api.page<Album>('/admin/albums', { ...staff, query: { limit: 50, ...q } }),
  createAlbum: (d: { title: string; description?: string; year: number; eventDate?: string | null; coverFileId?: ID | null; status?: PublishStatus; forAlumni?: boolean }) => api.post<Album>('/admin/albums', d, staff),
  updateAlbum: (id: ID, d: Partial<{ title: string; description: string; year: number; coverFileId: ID | null; status: PublishStatus }>) => api.patch<Album>(`/admin/albums/${id}`, d, staff),
  deleteAlbum: (id: ID) => api.del(`/admin/albums/${id}`, staff),
  albumItems: (id: ID) => api.get<AlbumItem[]>(`/admin/albums/${id}/items`, staff),
  addAlbumItems: (id: ID, fileIds: ID[]) => api.post<AlbumItem[]>(`/admin/albums/${id}/items`, { fileIds }, staff),
  removeAlbumItem: (id: ID, itemId: ID) => api.del(`/admin/albums/${id}/items/${itemId}`, staff),

  people: (type?: PersonType) => api.get<Person[]>('/admin/people', { ...staff, query: { type } }),
  createPerson: (d: PersonInput) => api.post<Person>('/admin/people', d, staff),
  updatePerson: (id: ID, d: Partial<PersonInput>) => api.patch<Person>(`/admin/people/${id}`, d, staff),
  deletePerson: (id: ID) => api.del(`/admin/people/${id}`, staff),

  jobs: () => api.page<Job>('/admin/jobs', { ...staff, query: { limit: 100 } }),
  createJob: (d: JobInput) => api.post<Job>('/admin/jobs', d, staff),
  updateJob: (id: ID, d: Partial<JobInput>) => api.patch<Job>(`/admin/jobs/${id}`, d, staff),
  deleteJob: (id: ID) => api.del(`/admin/jobs/${id}`, staff),
  applications: (q: { jobId?: ID; status?: Application['status']; q?: string; page?: number } = {}) => api.page<Application>('/admin/job-applications', { ...staff, query: { limit: 25, ...q } }),
  updateApplication: (id: ID, d: { status?: Application['status']; notes?: string }) => api.patch<Application>(`/admin/job-applications/${id}`, d, staff),
  resumeLink: (id: ID) => api.get<{ url: string }>(`/admin/job-applications/${id}/resume`, staff),

  videos: () => api.page<AlbumItem>('/admin/videos', { ...staff, query: { limit: 100 } }),
  createVideo: (d: { youtube: string; title?: string; caption?: string; order?: number }) => api.post<AlbumItem>('/admin/videos', d, staff),
  updateVideo: (id: ID, d: { youtube?: string; title?: string; caption?: string; order?: number }) => api.patch<AlbumItem>(`/admin/videos/${id}`, d, staff),
  deleteVideo: (id: ID) => api.del(`/admin/videos/${id}`, staff),

  hosts: () => api.get<Host[]>('/admin/appointment-hosts', staff),
  createHost: (d: HostInput) => api.post<Host>('/admin/appointment-hosts', d, staff),
  updateHost: (id: ID, d: Partial<HostInput>) => api.patch<Host>(`/admin/appointment-hosts/${id}`, d, staff),
  appointments: (q: { status?: AppointmentStatus; hostId?: ID; q?: string; page?: number; from?: string; to?: string } = {}) => api.page<Appointment>('/admin/appointments', { ...staff, query: { limit: 25, ...q } }),
  approveVisit: (id: ID) => api.post<Appointment>(`/admin/appointments/${id}/approve`, {}, staff),
  rejectVisit: (id: ID, reason: string) => api.post<Appointment>(`/admin/appointments/${id}/reject`, { reason }, staff),
  cancelVisit: (id: ID, reason: string) => api.post<Appointment>(`/admin/appointments/${id}/cancel`, { reason }, staff),
  completeVisit: (id: ID) => api.post<Appointment>(`/admin/appointments/${id}/complete`, {}, staff),
  noShowVisit: (id: ID) => api.post<Appointment>(`/admin/appointments/${id}/no-show`, {}, staff),
};

export type { Page };
