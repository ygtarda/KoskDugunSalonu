'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { venueAddress } from '@/lib/venue-details';
import styles from './CopyAddress.module.css';

export default function CopyAddress() {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const manual = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state === 'manual') manual.current?.focus({ preventScroll: true });
  }, [state]);
  const timer = useRef<number>();
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(venueAddress);
      setState('copied');
      timer.current = window.setTimeout(() => setState('idle'), 2500);
    } catch {
      setState('manual');
    }
  }

  return (
    <span className={styles.wrap}>
      <button type="button" onClick={copy} className={styles.copy}>
        {state === 'copied' ? <Check size={19} aria-hidden /> : <Copy size={19} aria-hidden />}
        <span aria-live="polite" aria-atomic="true">{state === 'copied' ? 'Adres kopyalandı' : 'Adresi kopyala'}</span>
      </button>
      {state === 'manual' && (
        <label className={styles.manual}>
          Adresi seçip kopyalayabilirsiniz.
          <input ref={manual} readOnly value={venueAddress} onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()} />
        </label>
      )}
    </span>
  );
}
