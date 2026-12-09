import { useEffect, useRef, useState } from 'react';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A navy + gold curtain that sweeps across when the visitor moves to another page. */
export function PageCurtain({ path }: { path: string }) {
  const first = useRef(true);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reducedMotion()) return;
    setRun((r) => r + 1);
  }, [path]);
  if (!run) return null;
  return (
    <div className="fx-curtain" key={run} aria-hidden="true">
      <i />
      <i />
      <img src="/brand/crest-reversed.png" alt="" />
    </div>
  );
}

/**
 * Gentle scroll parallax: any element with data-parallax="0.15" moves at that fraction of the
 * scroll distance relative to the middle of the screen. Re-scans when the page changes.
 */
export function useParallax(key: string) {
  useEffect(() => {
    if (reducedMotion()) return;
    let els: HTMLElement[] = [];
    let raf = 0;
    const scan = () => {
      els = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    };
    const update = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
        const f = parseFloat(el.dataset.parallax || '0.1');
        const d = (r.top + r.height / 2 - mid) * f;
        el.style.setProperty('--py', `${d.toFixed(1)}px`);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const t = window.setTimeout(() => {
      scan();
      update();
    }, 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [key]);
}
