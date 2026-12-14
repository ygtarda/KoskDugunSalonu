'use client';

import { remember, visit } from './VisitMemory';
import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import LoadingImage from '@/components/LoadingImage';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import panorama from '@/public/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp';
import stageAndScreen from '@/public/images/venue/kosk-dev-projeksiyon-ve-sahne-duzeni.webp';
import stage from '@/public/images/venue/kosk-nikah-kursusu-ve-dans-pisti-acisi.webp';
import floor from '@/public/images/venue/kosk-orkestra-sahnesi-ve-dans-pisti.webp';
import tables from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';
import MobileStepper from './MobileStepper';
import SlidingPhotos, { SlidingCopy, type Frame } from './SlidingPhotos';
import styles from './SalonTour.module.css';

const views = [
  { label: 'Genel görünüm', image: panorama, description: 'Sahne, dans pisti ve masalar aynı salonda.' },
  { label: 'Sahne', image: stage, description: 'Dans pistinden nikâh sahnesine bakış.' },
  { label: 'Dans pisti', image: floor, description: 'Orkestra sahnesinin önündeki dans pisti.' },
  { label: 'Masa düzeni', image: tables, description: 'Davet masasından çiçek ve şamdan detayı.' },
];
const photos = views.map(({ image, description }) => ({ image, alt: description }));
const desktopViews = [
  { label: 'Genel görünüm', image: stageAndScreen, description: 'Salonun sahnesi ve arkasındaki ekran.' },
  views[1],
  views[2],
  { label: 'Masa düzeni', image: panorama, description: 'Genel salon düzeninde davet masalarının yerleşimi.' },
  { label: 'Nişan alanı', image: tables, description: 'Nişan davetleri için hazırlanan masalar ve salon köşesi.' },
];
const desktopPhotos = desktopViews.map(({ image, description }) => ({ image, alt: description }));
const desktopQuery = '(min-width: 961px)';
const desktopMatches = () => window.matchMedia(desktopQuery).matches;
const serverUsesMobilePhotos = () => false;

function subscribeToDesktopLayout(listener: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

export default function SalonTour() {
  const isDesktop = useSyncExternalStore(subscribeToDesktopLayout, desktopMatches, serverUsesMobilePhotos);
  const [selection, setSelection] = useState<{ active: number; direction: -1 | 0 | 1 }>({ active: 0, direction: 0 });
  const active = isDesktop || selection.active < views.length ? selection.active : 0;
  const [frame, setFrame] = useState<Frame>({ current: 0, outgoing: null });

  useLayoutEffect(() => {
    const saved = visit().tour;
    if (saved && desktopViews[saved]) setSelection({ active: saved, direction: 0 });
  }, []);

  function select(index: number, stepDirection?: -1 | 1) {
    if (index === active) return;
    remember({ tour: index });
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
      <div className={styles.tourMedia}>
        <div className={styles.photoOptions} role="group" aria-label="Salonun farklı açıları">
          {desktopViews.map(({ label, image }, index) => (
            <button key={label} type="button" aria-pressed={active === index} onClick={() => select(index)}>
              <span className={styles.thumbnail}>
                <LoadingImage retryMode="auto" src={image} alt="" fill sizes="(max-height: 720px) 56px, 68px" loading="lazy" placeholder="blur" />
              </span>
              <span>{label}</span>
            </button>
          ))}
        </div>
        <figure className={styles.view}>
          <SlidingPhotos key={isDesktop ? 'desktop' : 'original'} photos={isDesktop ? desktopPhotos : photos}
            active={active} direction={selection.direction} className={styles.photo}
            transition={isDesktop ? 'vertical-slide' : 'slide'}
            sizes={isDesktop ? '(max-width: 1310px) 68vw, 865px' : '(max-width: 960px) 90vw, 1px'}
            onFrame={setFrame} />
          <figcaption aria-live="polite" className={styles.caption}>
            <SlidingCopy frame={frame}>
              {views.map(view => (
                <div className={styles.captionRow} key={view.label}>
                  <span>{view.description}</span>
                  <Link href="/galeri">Tüm fotoğraflar <ArrowUpRight size={16} aria-hidden="true" /></Link>
                </div>
              ))}
            </SlidingCopy>
          </figcaption>
        </figure>
        <div className={styles.photoNotes} aria-live="polite">
          <SlidingCopy frame={frame} vertical>
            {desktopViews.map(view => (
              <div className={styles.noteRow} key={view.label}>
                <p>{view.description}</p>
                <Link href="/galeri">Tüm fotoğraflar <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            ))}
          </SlidingCopy>
        </div>
      </div>
    </section>
  );
}
