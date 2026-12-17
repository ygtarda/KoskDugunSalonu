'use client';

import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GOOGLE_REVIEW_URL } from '@/data/reviews';
import { limitDownloads } from './connection';
import styles from './ReviewInvitation.module.css';

function prepareGoogle() {
  if (document.hidden || limitDownloads()) return;
  const origin = new URL(GOOGLE_REVIEW_URL).origin;
  if (document.head.querySelector(`link[rel="preconnect"][href="${origin}"]`)) return;
  const hint = document.createElement('link');
  hint.rel = 'preconnect';
  hint.href = origin;
  document.head.appendChild(hint);
  window.setTimeout(() => hint.remove(), 10000);
}

export default function ReviewLink() {
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!opening) return;
    // A cross-origin tab cannot signal completion. Clear feedback on return
    // or after a short interval if the browser keeps this tab in front.
    const reset = () => setOpening(false);
    const timer = window.setTimeout(reset, 4000);
    window.addEventListener('focus', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', reset);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [opening]);

  return (
    <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer"
      onPointerEnter={prepareGoogle} onFocus={prepareGoogle} onPointerDown={prepareGoogle}
      onClick={() => setOpening(true)}>
      <span className={styles.label} aria-live="polite">
        <span aria-hidden={opening}>Google’da yorum yazın</span>
        {opening && <span>Google açılıyor…</span>}
      </span>
      {opening ? <LoaderCircle size={18} className={styles.spinner} aria-hidden /> : <ArrowUpRight size={18} aria-hidden />}
    </a>
  );
}
