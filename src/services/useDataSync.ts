// SHARED FILE: identical copies live in lakshaya-school and lakshaya-landing.
// Edit it in lakshaya-school, then run `npm run sync:shared` there to copy it across.

import { useEffect, useState } from 'react';
import { DATA_EVENT, DataService, type BackendStatus } from './dataService';

/**
 * Re-renders the caller whenever DataService's cache changes (a backend sync finished,
 * or a write happened in this or another tab). Use the returned `version` as a memo
 * dependency so derived lists refresh.
 *
 * `ready` is false during server rendering and the first client render, so server-rendered
 * HTML (Next.js) matches the browser's first paint; read cached data only once it is true.
 */
export function useDataSync(): { version: number; ready: boolean; status: BackendStatus; pending: number } {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    bump(); // mounted: the browser cache is now readable
    window.addEventListener(DATA_EVENT, bump);
    window.addEventListener('storage', bump);
    return () => {
      window.removeEventListener(DATA_EVENT, bump);
      window.removeEventListener('storage', bump);
    };
  }, []);
  const ready = version > 0;
  return { version, ready, status: DataService.getBackendStatus(), pending: ready ? DataService.getPendingWrites() : 0 };
}

/** Keeps the cache fresh: sync now, when the tab regains focus, and every `intervalMs`. */
export function useBackendSync(intervalMs = 30000) {
  useEffect(() => {
    void DataService.sync();
    const onFocus = () => void DataService.sync();
    const onOnline = () => void DataService.sync();
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') void DataService.sync();
    }, intervalMs);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
      window.clearInterval(t);
    };
  }, [intervalMs]);
}
