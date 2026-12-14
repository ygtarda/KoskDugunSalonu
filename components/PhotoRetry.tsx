'use client';

import { useEffect, useRef } from 'react';
import { RotateCw } from 'lucide-react';
import styles from './PhotoRetry.module.css';

export function useReconnect(failed: boolean, retry: () => void) {
  const latest = useRef(retry);
  useEffect(() => { latest.current = retry; }, [retry]);
  useEffect(() => {
    if (!failed) return;
    const resume = () => latest.current();
    window.addEventListener('online', resume);
    return () => window.removeEventListener('online', resume);
  }, [failed]);
}

export default function PhotoRetry({ retry, label }: { retry: () => void; label: string }) {
  return (
    <button className={styles.retry} type="button" aria-label={label ? `Fotoğrafı tekrar yükle — ${label}` : 'Fotoğrafı tekrar yükle'}
      onClick={retry} onPointerDown={event => event.stopPropagation()}>
      <RotateCw size={16} aria-hidden /> Tekrar dene
    </button>
  );
}
