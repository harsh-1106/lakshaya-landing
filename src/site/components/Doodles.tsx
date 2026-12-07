import type { CSSProperties, ReactElement } from 'react';

// Hand-drawn decorative doodles for the playful theme. Purely decorative (aria-hidden).

type Kind = 'star' | 'squiggle' | 'plane' | 'sun' | 'heart' | 'spark' | 'loop' | 'pencil' | 'cloud' | 'dots';

const PATHS: Record<Kind, ReactElement> = {
  star: <path d="M24 4l5.6 12.4L43 18l-10 9.3 2.7 13.4L24 34.2 12.3 40.7 15 27.3 5 18l13.4-1.6z" strokeLinejoin="round" />,
  squiggle: <path d="M3 30c6-14 12-14 18 0s12 14 18 0 12-14 18 0" strokeLinecap="round" />,
  plane: (
    <>
      <path d="M4 22l40-16-12 36-8-14z" strokeLinejoin="round" />
      <path d="M24 28l20-22" strokeLinecap="round" />
      <path d="M2 40c6 0 8-4 12-6" strokeLinecap="round" strokeDasharray="2 4" />
    </>
  ),
  sun: (
    <>
      <circle cx="24" cy="24" r="9" />
      <path d="M24 3v7M24 38v7M3 24h7M38 24h7M9 9l5 5M34 34l5 5M39 9l-5 5M14 34l-5 5" strokeLinecap="round" />
    </>
  ),
  heart: <path d="M24 41S6 30 6 17a9 9 0 0118-3 9 9 0 0118 3c0 13-18 24-18 24z" strokeLinejoin="round" />,
  spark: <path d="M24 3v12M24 33v12M3 24h12M33 24h12M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7" strokeLinecap="round" />,
  loop: <path d="M4 34c10 0 14-22 24-22 8 0 8 12 0 12s-6-16 6-16 10 18 10 18" strokeLinecap="round" strokeLinejoin="round" />,
  pencil: (
    <>
      <path d="M8 40l4-12 22-22 8 8-22 22z" strokeLinejoin="round" />
      <path d="M30 10l8 8M12 28l8 8" />
    </>
  ),
  cloud: <path d="M14 36h22a8 8 0 000-16 11 11 0 00-21-3A9.5 9.5 0 0014 36z" strokeLinejoin="round" />,
  dots: (
    <>
      <circle cx="8" cy="8" r="3" />
      <circle cx="24" cy="8" r="3" />
      <circle cx="40" cy="8" r="3" />
      <circle cx="16" cy="22" r="3" />
      <circle cx="32" cy="22" r="3" />
    </>
  ),
};

export function Doodle({ kind, color = 'currentColor', size = 48, fill, className = '', style }: { kind: Kind; color?: string; size?: number; fill?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill={fill ? color : 'none'}
      stroke={color}
      strokeWidth={fill ? 0 : 3}
      className={`doodle ${className}`}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[kind]}
    </svg>
  );
}

/** Wavy edge between sections. `flip` puts the wave on top. */
export function Wave({ color = '#fff8ec', flip }: { color?: string; flip?: boolean }) {
  return (
    <svg className={`pl-wave${flip ? ' flip' : ''}`} viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40c120 30 240 30 360 0s240-30 360 0 240 30 360 0 240-30 360 0v40H0z" fill={color} />
    </svg>
  );
}
