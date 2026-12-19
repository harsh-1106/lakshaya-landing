import { useEffect, useState } from 'react';
import { siteApi, type MenuLink } from '../services/contentApi';
import { SCHOOL } from './data/content';

// School details saved in the admin console (Site Settings) replace the built-in ones in SCHOOL.
// Anything left empty there keeps the built-in text. Loaded once per visit.

const httpUrl = (v?: string) => (v && /^https?:\/\//i.test(v) ? v : undefined);

async function apply() {
  const s = await siteApi.settings();
  const lines = s.contact?.address?.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const phones = s.contact?.phones?.filter(Boolean);
  const next: Partial<typeof SCHOOL> = {
    name: s.school?.name,
    vision: s.school?.vision,
    mission: s.school?.mission,
    email: s.contact?.email,
    phones: phones?.length ? phones : undefined,
    addressLines: lines?.length ? lines : undefined,
    officeHours: s.contact?.officeHours,
    mapEmbed: httpUrl(s.contact?.mapEmbedUrl),
    facebook: httpUrl(s.social?.facebook),
    youtube: httpUrl(s.social?.youtube),
    instagram: httpUrl(s.social?.instagram),
    linkedin: httpUrl(s.social?.linkedin),
    x: httpUrl(s.social?.x),
    whatsapp: s.social?.whatsappNumber,
    brochure: s.brochureFile?.url ?? undefined,
  };
  Object.assign(SCHOOL, Object.fromEntries(Object.entries(next).filter(([, v]) => v)));
}

let loading: Promise<void> | null = null;

/** Call once in SiteApp: re-renders the site when the saved details arrive. */
export function useSiteInfo() {
  const [, refresh] = useState(0);
  useEffect(() => {
    let live = true;
    loading ??= apply();
    loading.then(() => live && refresh(1)).catch(() => {
      loading = null; // backend not reachable: keep the built-in details, try again on the next page
    });
    return () => {
      live = false;
    };
  }, []);
}

let footer: Promise<MenuLink[]> | null = null;

/** Extra footer links chosen in the admin console. */
export function useFooterLinks() {
  const [links, setLinks] = useState<MenuLink[]>([]);
  useEffect(() => {
    let live = true;
    footer ??= siteApi.menu('footer').then((m) => m.items.filter((i) => i.url));
    footer.then((l) => live && setLinks(l)).catch(() => {
      footer = null;
    });
    return () => {
      live = false;
    };
  }, []);
  return links;
}
