'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import panorama from '@/public/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp';
import stage from '@/public/images/venue/kosk-nikah-kursusu-ve-dans-pisti-acisi.webp';
import floor from '@/public/images/venue/kosk-orkestra-sahnesi-ve-dans-pisti.webp';
import tables from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';
import MobileStepper from './MobileStepper';
import styles from './SalonTour.module.css';

const views = [
  { label: 'Genel görünüm', image: panorama, description: 'Sahne, dans pisti ve masalar aynı salonda.' },
  { label: 'Sahne', image: stage, description: 'Dans pistinden nikâh sahnesine bakış.' },
  { label: 'Dans pisti', image: floor, description: 'Orkestra sahnesinin önündeki dans pisti.' },
  { label: 'Masa düzeni', image: tables, description: 'Davet masasından çiçek ve şamdan detayı.' },
];

export default function SalonTour() {
  const [active, setActive] = useState(0);
  const [displayed, setDisplayed] = useState(0);
  const [ready, setReady] = useState<Record<number, boolean>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const current = ready[active] ? active : displayed;
  const view = views[current];
  function select(index: number) {
    setDisplayed(current);
    setActive(index);
  }

  return (
    <section className={styles.tour} id="salon-turu" aria-labelledby="salon-turu-title">
      <header className={styles.header}>
        <h2 id="salon-turu-title">Salonu keşfedin</h2>
        <div className={styles.options} role="group" aria-label="Salonun farklı açıları">
          {views.map(({ label }, index) => (
            <button key={label} type="button" aria-pressed={active === index} onClick={() => select(index)}>
              {label}
            </button>
          ))}
        </div>
        <div className={styles.mobileOptions}>
          <MobileStepper label="Salon açısı" labels={views.map(({ label }) => label)} active={active} onSelect={select} />
        </div>
      </header>
      <figure className={styles.view}>
        <div className={styles.photo} aria-busy={active !== current && !failed[active]}>
          {views.map((item, index) => (
            <Image key={item.label} src={item.image} alt={index === current ? item.description : ''}
              fill loading={index === active && index !== 0 ? 'eager' : 'lazy'}
              fetchPriority={index === active ? 'auto' : 'low'} placeholder="blur"
              className={index === current ? undefined : styles.preparing}
              sizes="(max-width: 1310px) 90vw, 1174px"
              onLoad={() => setReady((photos) => ({ ...photos, [index]: true }))}
              onError={() => setFailed((photos) => ({ ...photos, [index]: true }))} />
          ))}
          {active !== current && (
            <span className={styles.photoStatus} role="status">
              {failed[active] ? 'Fotoğraf yüklenemedi' : 'Fotoğraf yükleniyor'}
            </span>
          )}
        </div>
        <figcaption className={styles.caption}>
          <span aria-live="polite">{view.description}</span>
          <Link href="/galeri">Tüm fotoğraflar <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </figcaption>
      </figure>
    </section>
  );
}
