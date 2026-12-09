import { useEffect, useSyncExternalStore } from 'react';

/**
 * Lets the header take its colour from the banner photo under it.
 *
 * A page's hero calls useHeroTint(photoSrc). We sample the top band of that photo (the part the
 * header sits on), deepen the colour so white text stays readable, and publish it as the CSS
 * variable --hdr-tint ("r, g, b") on <html>. The header subscribes with useHeroState() so it knows
 * a photo is behind it.
 */

const NAVY = '11, 44, 107';
let state = { on: false, rgb: NAVY };
const subs = new Set<() => void>();
const cache = new Map<string, string>();

function publish(next: Partial<typeof state>) {
  state = { ...state, ...next };
  document.documentElement.style.setProperty('--hdr-tint', state.rgb);
  subs.forEach((f) => f());
}

function deepen(r: number, g: number, b: number): string {
  // RGB -> HSL, then clamp lightness and saturation into a rich, dark band.
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  const S = Math.min(Math.max(s, 0.25), 0.6);
  const L = 0.2;
  const q = L < 0.5 ? L * (1 + S) : L + S - L * S;
  const p = 2 * L - q;
  const ch = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [ch(h + 1 / 3), ch(h), ch(h - 1 / 3)].map((x) => Math.round(x * 255)).join(', ');
}

function sample(src: string): Promise<string> {
  const hit = cache.get(src);
  if (hit) return Promise.resolve(hit);
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    // Photos uploaded in the admin console come from the backend's address; ask for CORS so the
    // canvas can be read. If the server does not allow it, we fall back to navy.
    if (new URL(src, location.href).origin !== location.origin) img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = 48, h = 32;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve(NAVY);
        ctx.drawImage(img, 0, 0, w, h);
        // Top quarter of the photo: that is what the header covers.
        const { data } = ctx.getImageData(0, 0, w, Math.round(h / 4));
        let R = 0, G = 0, B = 0, W = 0;
        for (let k = 0; k < data.length; k += 4) {
          const r = data[k], g = data[k + 1], b = data[k + 2];
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          // Favour colourful pixels so a grey sky does not wash everything out.
          const wgt = 1 + ((mx - mn) / 255) * 3;
          R += r * wgt; G += g * wgt; B += b * wgt; W += wgt;
        }
        const out = deepen(R / W, G / W, B / W);
        cache.set(src, out);
        resolve(out);
      } catch {
        resolve(NAVY);
      }
    };
    img.onerror = () => resolve(NAVY);
    img.src = src;
  });
}

/** Call from a page hero with the photo currently on screen. */
export function useHeroTint(src: string | null | undefined) {
  useEffect(() => {
    if (!src) return;
    let alive = true;
    publish({ on: true });
    sample(src).then((rgb) => alive && publish({ rgb }));
    return () => {
      alive = false;
      publish({ on: false });
    };
  }, [src]);
}

/** For the header: is a photo banner behind it right now? */
export function useHeroState() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => state.on,
    () => false,
  );
}
