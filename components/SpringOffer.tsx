'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Phone, Gift, X } from 'lucide-react';
import Image from 'next/image';
import photo from '../public/images/venue/kosk-ilk-dans-sis-bulutu.webp';
import { campaign } from '@/data/campaign';
import styles from './SpringOffer.module.css';

const midnight = (day: string) => Date.parse(day + 'T00:00:00+03:00');
const start = midnight(campaign.publishFrom);
const first = midnight(campaign.eventFrom);
const last = midnight(campaign.eventThrough);
const expiry = last + 86_400_000;
const format = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul',
});

export default function SpringOffer() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const now = Date.now();
      setVisible(first <= last && now >= start && now < expiry);
      const next = now < start ? start : expiry;
      if (next > now) timer = window.setTimeout(sync, Math.min(next - now, 3_600_000));
    }
    sync();
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);

  return visible ? <OfferCard /> : null;
}

function OfferCard() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    }
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <aside className={styles.layer} data-open={open} aria-label={campaign.tab}>
      <div className={styles.shade} aria-hidden="true" />
      <div ref={root} className={styles.offer}>
        <button aria-label={open ? campaign.tab + " kartını kapat" : campaign.tab} ref={trigger} type="button" className={styles.tab}
          aria-expanded={open} aria-controls="spring-offer" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <Gift size={21} aria-hidden />}
          <span>{campaign.tab}</span>
        </button>
        <div id="spring-offer" className={styles.panel} aria-hidden={!open}>
          <div className={styles.photo}>
            <Image src={photo} alt="" fill sizes="(max-width: 360px) 84vw, 336px"
              loading="lazy" placeholder="blur" />
          </div>
          <div className={styles.copy}>
            <p>{format.formatRange(first, last)}</p>
            <h2>{campaign.title}</h2>
            <span>{campaign.callToAction}</span>
          </div>
          <a href="tel:+905382969079" tabIndex={open ? 0 : -1}>
            <Phone size={20} aria-hidden />
            <strong>0538 296 90 79</strong>
            <ArrowUpRight size={19} aria-hidden />
          </a>
        </div>
      </div>
    </aside>
  );
}
