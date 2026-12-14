'use client';

import { useSyncExternalStore } from 'react';

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string; downlink?: number };
function connection() {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

export function limitDownloads() {
  const info = connection();
  return !navigator.onLine || Boolean(info?.saveData || /^(slow-2g|2g|3g)$/.test(info?.effectiveType ?? '')
    || (info?.downlink !== undefined && info.downlink < 1.5));
}

function subscribe(notify: () => void) {
  const info = connection();
  info?.addEventListener?.('change', notify);
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    info?.removeEventListener?.('change', notify);
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

export function useLimitedDownloads() {
  return useSyncExternalStore(subscribe, limitDownloads, () => true);
}
