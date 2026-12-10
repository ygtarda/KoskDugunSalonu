'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import panorama from '@/public/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp';
import stage from '@/public/images/venue/kosk-nikah-kursusu-ve-dans-pisti-acisi.webp';
import floor from '@/public/images/venue/kosk-orkestra-sahnesi-ve-dans-pisti.webp';
import tables from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';
import MobileStepper from './MobileStepper';
import SlidingPhotos from './SlidingPhotos';
import styles from './SalonTour.module.css';

const views = [
  { label: 'Genel görünüm', image: panorama, description: 'Sahne, dans pisti ve masalar aynı salonda.' },
  { label: 'Sahne', image: stage, description: 'Dans pistinden nikâh sahnesine bakış.' },
  { label: 'Dans pisti', image: floor, description: 'Orkestra sahnesinin önündeki dans pisti.' },
  { label: 'Masa düzeni', image: tables, description: 'Davet masasından çiçek ve şamdan detayı.' },
];
const photos = views.map(({ image, description }) => ({ image, alt: description }));

export default function SalonTour() {
  const [{ active, direction }, setSelection] = useState<{ active: number; direction: -1 | 0 | 1 }>({ active: 0, direction: 0 });
  const [displayed, setDisplayed] = useState(0);

  function select(index: number, stepDirection?: -1 | 1) {
    if (index === active) return;
    setSelection({ active: index, direction: stepDirection ?? (index > active ? 1 : -1) });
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
        <SlidingPhotos photos={photos} active={active} direction={direction} className={styles.photo}
          sizes="(max-width: 1310px) 90vw, 1174px" onDisplayed={setDisplayed} />
        <figcaption className={styles.caption}>
          <span aria-live="polite">{views[displayed].description}</span>
          <Link href="/galeri">Tüm fotoğraflar <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </figcaption>
      </figure>
    </section>
  );
}
