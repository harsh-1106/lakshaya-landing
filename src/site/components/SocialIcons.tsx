import { SCHOOL } from '../data/content';

// Brand marks are not part of lucide-react, so they are inlined here.

export function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9Z" />
    </svg>
  );
}

export function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
    </svg>
  );
}

export function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.9 8.6H3.6V20h3.3V8.6ZM5.2 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.5c0-3-1.6-5.2-4.6-5.2-1.5 0-2.6.8-3 1.6V8.6H9.6V20h3.3v-5.8c0-1.5.3-2.9 2.1-2.9s1.9 1.7 1.9 3V20h3.3l.2-6.5Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="0.6" fill="currentColor" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.5 3.5h3l-6.6 7.6 7.8 9.4h-6.1l-4.8-5.8-5.4 5.8h-3l7.1-8.1L2 3.5h6.3l4.3 5.3 4.9-5.3Zm-1 15.2h1.7L7.6 5.2H5.8l10.7 13.5Z" />
    </svg>
  );
}

/** The school's social accounts; the ones without an address are left out. */
export function SocialLinks() {
  return [
    { label: 'Facebook', href: SCHOOL.facebook, Icon: FacebookIcon },
    { label: 'YouTube', href: SCHOOL.youtube, Icon: YoutubeIcon },
    { label: 'Instagram', href: SCHOOL.instagram, Icon: InstagramIcon },
    { label: 'LinkedIn', href: SCHOOL.linkedin, Icon: LinkedinIcon },
    { label: 'X', href: SCHOOL.x, Icon: XIcon },
  ].map(
    ({ label, href, Icon }) =>
      href && (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
          <Icon />
        </a>
      ),
  );
}
