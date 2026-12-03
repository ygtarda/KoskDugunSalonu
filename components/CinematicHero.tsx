'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Play, X } from 'lucide-react';
import hall from '@/public/images/venue/kosk-ana-salon-kusursuz-simetri.webp';
import styles from './CinematicHero.module.css';

export default function CinematicHero() {
  const [filmOpen, setFilmOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const photo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filmOpen || !photo.current) return;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.15,
    });
    observer.observe(photo.current);
    return () => observer.disconnect();
  }, [filmOpen]);

  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <div className={styles.intro}>
        <p className={styles.location}>Polatlı, Ankara</p>
        <h1 id="home-title">Köşk <em>Düğün Salonu</em></h1>
        <p className={styles.description}>1.000 kişilik, kolonsuz kapalı salon.</p>
        <div className={styles.details}>
          <Link href="/iletisim#randevu-formu" className={styles.primary}>
            Tarih ve teklif sor <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link href="/galeri">Fotoğraf galerisi <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <a href="#salon-ozellikleri" className={styles.scroll}><ArrowDown size={16} aria-hidden="true" /> Salonu keşfet</a>
      </div>

      <div className={styles.photo} ref={photo}>
        <Image src={hall} alt="Köşk Düğün Salonu’nun dans pisti, sahnesi ve avizesi"
          priority loading="eager" sizes="(max-width: 760px) 100vw, 62vw" />
        {filmOpen && visible && (
          <video className={styles.video} src="/hero-video.mp4" muted autoPlay playsInline loop preload="none"
            aria-hidden="true" />
        )}
        <button type="button" className={styles.film} aria-pressed={filmOpen}
          onClick={() => { setVisible(false); setFilmOpen(!filmOpen); }}>
          {filmOpen ? <X size={17} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {filmOpen ? 'Filmi kapat' : 'Salon filmini izle'}
        </button>
      </div>

    </section>
  );
}
