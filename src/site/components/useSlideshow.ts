import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

/**
 * Shared slideshow state for every carousel on the site.
 *
 * Autoplay is driven by the progress bar's own CSS animation: when the bar
 * finishes (`onAnimationEnd`) we advance. That keeps the visual timer and the
 * actual slide change perfectly in sync, and pausing (hover, focus, off-screen,
 * hidden tab, user toggle) is simply `animation-play-state: paused`.
 */
export function useSlideshow(count: number, opts: { interval?: number; autoplay?: boolean } = {}) {
  const { interval = 6500, autoplay = true } = opts;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      mq.removeEventListener?.('change', sync);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);

  const autoplayEnabled = autoplay && !reducedMotion && count > 1;
  const running = autoplayEnabled && !userPaused && !hovered && !focused && inView && !docHidden;

  /** Arrow-key navigation for a role="tablist". */
  const onTabKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    let target: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = (index + 1) % count;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = (index - 1 + count) % count;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = count - 1;
    if (target === null) return;
    e.preventDefault();
    go(target);
    const tabs = e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[target]?.focus();
  };

  return {
    index,
    go,
    next,
    prev,
    running,
    autoplayEnabled,
    userPaused,
    toggleUserPaused: () => setUserPaused((p) => !p),
    rootRef,
    onTabKeyDown,
    /** Spread on the area that should pause autoplay while the pointer / keyboard focus is inside. */
    pauseProps: {
      onPointerEnter: (e: PointerEvent) => {
        if (e.pointerType === 'mouse') setHovered(true);
      },
      onPointerLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (e: FocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      },
    },
    /** Props for the progress bar element of the active slide. */
    progressProps: {
      className: `lis-autoplay-bar${running ? ' running' : ''}`,
      style: { ['--autoplay-ms' as string]: `${interval}ms` },
      onAnimationEnd: (e: AnimationEvent) => {
        if (e.target === e.currentTarget && running) next();
      },
      'aria-hidden': true as const,
    },
  };
}
