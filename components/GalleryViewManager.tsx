'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight, Grid2X2, Images } from 'lucide-react';
import type { Slide } from '@/components/ui/polaroid-line-carousel';
import GalleryLightbox, { type GalleryItem } from '@/components/GalleryLightbox';
import Breadcrumb from '@/components/Breadcrumb';
import styles from './GalleryViewManager.module.css';

// Bundle with the gallery during hot reload so an older tab cannot request a stale carousel chunk.
const PolaroidLineCarousel = process.env.NODE_ENV === 'development'
  ? (require('@/components/ui/polaroid-line-carousel') as typeof import('@/components/ui/polaroid-line-carousel')).default
  : dynamic(() => import('@/components/ui/polaroid-line-carousel'), { ssr: false });

type GalleryView = 'vitrin' | 'klasik';

export default function GalleryViewManager({ galleryItems, venueSlides }: {
  galleryItems: GalleryItem[];
  venueSlides: Slide[];
}) {
  const [view, setView] = useState<GalleryView>('klasik');

  useEffect(() => {
    const syncView = () => {
      const query = new URLSearchParams(window.location.search);
      setView(query.get('gorunum') === 'vitrin' ? 'vitrin' : 'klasik');
    };
    syncView();
    window.addEventListener('popstate', syncView);
    return () => window.removeEventListener('popstate', syncView);
  }, []);

  function switchView(nextView: GalleryView) {
    if (nextView === view) return;
    const url = new URL(window.location.href);
    url.searchParams.set('gorunum', nextView);
    window.history.pushState(null, '', url);
    setView(nextView);
  }

  return (
    <>
      <Breadcrumb items={[{ label: 'Fotoğraf galerisi', href: '/galeri' }]} />
      <div className={`container ${styles.gallery}`}>
        <div className={styles.heading}>
          <h1>Fotoğraf galerisi</h1>
          <div className={styles.views} role="group" aria-label="Galeri görünümü">
            <button type="button" aria-pressed={view === 'klasik'} onClick={() => switchView('klasik')}>
              <Grid2X2 size={16} aria-hidden="true" /> Fotoğraf ızgarası
            </button>
            <button type="button" aria-pressed={view === 'vitrin'} onClick={() => switchView('vitrin')}>
              <Images size={16} aria-hidden="true" /> Polaroid vitrin
            </button>
          </div>
        </div>

      </div>

      {view === 'vitrin' ? (
        <section className={styles.carousel} aria-label="Polaroid fotoğraf vitrini">
          <PolaroidLineCarousel
            className={styles.viewEntrance}
            slides={venueSlides.map((slide) => ({
              ...slide,
              blurDataURL: galleryItems.find((item) => item.src === slide.image)?.blurDataURL,
            }))}
            height="clamp(430px, 57vh, 565px)" cardWidth={270} sag={22} topOffset={23} swing={1.05}
            autoplay={0} background="var(--color-bg)" string="var(--color-text-muted)" />
        </section>
      ) : (
        <div className={`container ${styles.gridEntrance}`}><GalleryLightbox items={galleryItems} /></div>
      )}

      <div className="container">
        <div className={styles.visit}>
          <Link href="/iletisim#randevu-formu">Salonu yerinde görün <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </>
  );
}
