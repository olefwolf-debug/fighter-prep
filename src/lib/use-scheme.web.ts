import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-color-scheme: dark)';
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};

/** Im Browser: Der Server kennt die Einstellung nicht und liefert hell, danach zählt die Einstellung des Geräts. */
export const useScheme = (): 'light' | 'dark' =>
  useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(QUERY).matches ? 'dark' : 'light'),
    () => 'light',
  );
