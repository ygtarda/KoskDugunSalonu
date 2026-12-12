'use client';

import { useRef, type PointerEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import WhatsAppIcon from './WhatsAppIcon';
import { ArrowDown, ArrowUpRight, Phone } from 'lucide-react';
import rings from '@/public/images/altin-alyans.webp';
import styles from './CinematicHero.module.css';

export default function CinematicHero({ exploreHref = "#salon-ozellikleri" }: { exploreHref?: string }) {
  const artwork = useRef<HTMLDivElement>(null);

  const ringArtwork = useRef<HTMLImageElement>(null);

  function followLight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    artwork.current?.style.setProperty('--light-x', `${x * 74}px`);
    artwork.current?.style.setProperty('--light-y', `${y * 54}px`);
    ringArtwork.current?.style.setProperty('--ring-x', `${x * 4}px`);
    ringArtwork.current?.style.setProperty('--ring-y', `${y * 4}px`);
  }

  function centerLight() {
    artwork.current?.style.removeProperty('--light-x');
    artwork.current?.style.removeProperty('--light-y');
    ringArtwork.current?.style.removeProperty('--ring-x');
    ringArtwork.current?.style.removeProperty('--ring-y');
  }

  return (
    <section className={styles.hero} aria-labelledby="home-title" onPointerMove={followLight} onPointerLeave={centerLight}>
      <div className={styles.artwork} ref={artwork} aria-hidden="true">
        <div className={styles.foldLeft} />
        <div className={styles.foldRight} />
        <div className={styles.light} />
      </div>

      <div className={styles.content}>
        <Image ref={ringArtwork} className={styles.rings} src={rings} alt="" width={48} height={32}
          priority loading="eager" sizes="(max-width: 382px) 26px, (max-width: 705px) 6.8vw, 48px" />
        <p className={styles.location}>Polatlı, Ankara</p>
        <h1 id="home-title">Köşk <em>Düğün Salonu</em></h1>
        <p className={styles.lead}>Düğün, nişan ve kına geceleriniz için 1.000 kişilik, kolonsuz kapalı salon.</p>
        <div className={styles.contacts}>
          <a className={styles.call} href="tel:+905382969079">
            <span className={styles.seal}><Phone size={16} strokeWidth={1.7} aria-hidden /></span>
            <span><small>Hemen ara</small>0538 296 90 79</span>
            <ArrowUpRight size={14} aria-hidden />
          </a>
          <a className={styles.chat} href="https://wa.me/905382969079" target="_blank" rel="noopener noreferrer">
            <span className={styles.seal}><WhatsAppIcon size={18} /></span>
            <span><small>WhatsApp</small>Bilgi al</span>
            <ArrowUpRight size={14} aria-hidden />
          </a>
        </div>
        <Link href="/iletisim#randevu-formu" className={`btn-enquiry ${styles.primary}`}>
          Tarih ve teklif sor <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
      </div>

      <a href={exploreHref} className={styles.explore}>
        <span className={styles.exploreLabel}>Salonu keşfet</span>
        <ArrowDown size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
