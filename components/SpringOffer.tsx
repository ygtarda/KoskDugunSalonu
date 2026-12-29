'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Phone, X } from 'lucide-react';
import Image from 'next/image';
import photo from '../public/images/venue/kosk-soz-nisan-fotograf-kosesi.webp';
import { campaign } from '@/data/campaign';
import WhatsAppIcon from './WhatsAppIcon';
import VaporShell, { type VaporPhase } from './VaporMist';
import styles from './SpringOffer.module.css';

const midnight = (day: string) => Date.parse(day + 'T00:00:00+03:00');
const start = midnight(campaign.publishFrom);
const first = midnight(campaign.eventFrom);
const last = midnight(campaign.eventThrough);
const expiry = last + 86_400_000;
const format = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Istanbul',
});
const whatsappHref = `https://wa.me/905382969079?text=${encodeURIComponent(campaign.whatsappMessage)}`;

export default function SpringOffer({ vaporPhase = 'idle' }: { vaporPhase?: VaporPhase }) {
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

  return visible ? <OfferCard vaporPhase={vaporPhase} /> : null;
}

function OfferCard({ vaporPhase }: { vaporPhase: VaporPhase }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (vaporPhase === 'vaporized') setOpen(false);
  }, [vaporPhase]);

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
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

  function handleClose() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  return (
    <aside className={styles.layer} data-open={open} aria-label={campaign.tab}>
      <div className={styles.shade} aria-hidden="true" onClick={handleClose} />
      <div ref={root} className={styles.anchor}>
        <VaporShell phase={vaporPhase} shape="pill">
          <button
            ref={trigger}
            type="button"
            className={styles.pill}
            aria-expanded={open}
            aria-controls="spring-offer"
            aria-label={`${campaign.tab}: ${campaign.title}`}
            aria-hidden={vaporPhase === 'vaporized'}
            tabIndex={open || vaporPhase === 'vaporized' ? -1 : 0}
            onClick={() => setOpen(true)}
          >
            <span className={styles.seal} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2C12.75 7.45 16.55 11.25 22 12C16.55 12.75 12.75 16.55 12 22C11.25 16.55 7.45 12.75 2 12C7.45 11.25 11.25 7.45 12 2Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className={styles.pillText}>
              <span className={styles.pillSeason}>{campaign.season}</span>
              <span className={styles.pillBadge}>{campaign.badge}</span>
            </span>
            <ArrowUpRight className={styles.pillArrow} size={15} aria-hidden="true" />
          </button>
        </VaporShell>

        <div
          id="spring-offer"
          className={styles.card}
          role="region"
          aria-label={campaign.title}
          aria-hidden={!open}
        >
          <div className={styles.heroBand}>
            <button
              ref={closeBtn}
              type="button"
              className={styles.closeBtn}
              aria-label={`${campaign.tab} kartını kapat`}
              tabIndex={open ? 0 : -1}
              onClick={handleClose}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className={styles.archWrap}>
            <div className={styles.arch}>
              <Image
                src={photo}
                alt="Köşk Düğün Salonu krem perdeler ve beyaz çiçeklerle hazırlanmış bahar köşesi"
                fill
                sizes="220px"
                loading="lazy"
                placeholder="blur"
              />
            </div>
          </div>

          <div className={styles.body}>
            <p className={styles.dateRange}>{format.formatRange(first, last)}</p>
            <h2 className={styles.title}>{campaign.title}</h2>
            <p className={styles.subtitle}>{campaign.callToAction}</p>

            <div className={styles.actions}>
              <a
                href="tel:+905382969079"
                className={styles.primaryAction}
                tabIndex={open ? 0 : -1}
              >
                <span className={styles.actionSeal} aria-hidden="true">
                  <Phone size={15} />
                </span>
                <span className={styles.actionCopy}>
                  <span className={styles.actionKicker}>Hemen ara</span>
                  <strong className={styles.actionValue}>0538 296 90 79</strong>
                </span>
                <ArrowUpRight className={styles.actionArrow} size={16} aria-hidden="true" />
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryAction}
                tabIndex={open ? 0 : -1}
              >
                <span className={styles.waSeal} aria-hidden="true">
                  <WhatsAppIcon size={16} />
                </span>
                <span className={styles.secondaryLabel}>WhatsApp&apos;tan teklif al</span>
                <ArrowUpRight className={styles.secondaryArrow} size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
