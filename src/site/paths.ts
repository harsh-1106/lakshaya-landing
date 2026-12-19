// Every public URL of the site with its title + description. Used by the Next.js route to
// pre-render each page (generateStaticParams) and to set <title>/<meta description> on the server.
import { FOCUS } from './data/content';
import { ALBUMS } from './data/generated';
import { PAGE_META } from './data/pageMeta';

export interface PageMetaInfo {
  title: string;
  description?: string;
}

export const SITE_PAGES: Record<string, PageMetaInfo> = {
  '/': { title: 'Home' },
  ...Object.fromEntries(Object.entries(PAGE_META).map(([k, v]) => [k, { title: v.title, description: v.lead }])),
  ...Object.fromEntries(FOCUS.map((f) => [`/focus/${f.slug}`, { title: f.title, description: f.excerpt }])),
  '/admissions': { title: 'Admissions', description: 'Admission process, age criteria and documents for Nursery to Grade 11 at Lakshaya International School.' },
  '/admissions/visit': { title: 'Book a Campus Visit', description: 'Pick a free time and book your visit to Lakshaya International School, Ahmedabad. Confirmed by email.' },
  '/school-life': { title: 'School Life & Calendar', description: 'School calendar of holidays, exams and events, plus news, achievements and circulars from Lakshaya.' },
  '/admissions/inquiry': { title: 'Admission Inquiry', description: 'Apply online for admission to Lakshaya International School, Ahmedabad.' },
  '/achievements': { title: 'Achievements', description: 'Awards, medals and proud moments of Lakshaya students and staff.' },
  '/gallery': { title: 'Gallery', description: 'Photo albums from events, celebrations and everyday life at Lakshaya.' },
  ...Object.fromEntries(ALBUMS.map((a) => [`/gallery/${a.id}`, { title: a.title, description: a.description }])),
  '/mandatory-public-disclosure': { title: 'Mandatory Public Disclosure', description: 'CBSE mandatory public disclosure documents.' },
  '/contact': { title: 'Contact', description: 'Address, phone numbers, email and directions to Lakshaya International School.' },
  '/alumni': { title: 'Alumni', description: 'The Lakshaya alumni network: reconnect with batchmates, mentor students, and join school events.' },
  '/alumni/directory': { title: 'Alumni Directory', description: 'Find approved Lakshaya alumni by batch and profession (alumni log-in required).' },
  '/alumni/register': { title: 'Alumni Registration', description: 'Former Lakshaya students: register to join the alumni network.' },
  '/alumni/events': { title: 'Alumni Events', description: 'Reunions, homecomings and career talks hosted by the school.' },
  '/alumni/news': { title: 'Alumni News', description: 'News, stories and albums for Lakshaya alumni (alumni log-in required).' },
  '/alumni/give-back': { title: 'Give Back', description: 'Lakshaya alumni: offer to mentor students or support the school.' },
  '/alumni/profile': { title: 'My Alumni Profile', description: 'Update your details and choose what other alumni can see.' },
  '/alumni/login': { title: 'Alumni Log in', description: 'Log in to the Lakshaya alumni network to find batchmates and register for events.' },
};

export const ALL_PATHS = Object.keys(SITE_PAGES);

export function pageTitle(path: string): string {
  const t = SITE_PAGES[path]?.title;
  return !t || t === 'Home' ? 'Lakshaya International School, Ahmedabad' : `${t} | Lakshaya International School`;
}
