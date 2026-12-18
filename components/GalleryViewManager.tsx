'use client';

import { useLayoutEffect, useState } from 'react';
import { SectionSkeleton } from './Skeleton';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowUpRight, Grid2X2, Images } from 'lucide-react';
import type { Slide } from '@/components/ui/polaroid-line-carousel';
import type { GalleryItem } from '@/components/GalleryLightbox';
import Breadcrumb from '@/components/Breadcrumb';
import styles from './GalleryViewManager.module.css';

// Bundle with the gallery during hot reload so an older tab cannot request a stale carousel chunk.
const PolaroidLineCarousel = process.env.NODE_ENV === 'development'
  ? (require('@/components/ui/polaroid-line-carousel') as typeof import('@/components/ui/polaroid-line-carousel')).default
  : dynamic(() => import('@/components/ui/polaroid-line-carousel'), { loading: () => <SectionSkeleton layout="carousel" /> });

const GalleryGrid = dynamic(() => import('@/components/GalleryLightbox'), {
  ssr: false,
  loading: () => <div className={styles.pending}><SectionSkeleton layout="gallery" /></div>,
});
const GalleryLightbox = dynamic(() => import('@/components/GalleryLightbox'), { ssr: false });

type GalleryView = 'vitrin' | 'klasik';

export default function GalleryViewManager({ galleryItems, venueSlides, children }: {
  children: React.ReactNode;
  galleryItems: GalleryItem[];
  venueSlides: Slide[];
}) {
  // Static HTML is shared by both URLs. Don't mount or fetch the wrong gallery.
  const [view, setView] = useState<GalleryView | null>(null);
  const [preview, setPreview] = useState<{ slideIndex: number; trigger: HTMLButtonElement } | null>(null);
  const previewItems = preview ? venueSlides.flatMap((slide, slideIndex) => {
    if (!slide.image) return [];
    const galleryItem = galleryItems.find((item) => item.src === slide.image);
    return [{
      ...galleryItem,
      id: slide.image,
      src: slide.image,
      title: slide.title ?? galleryItem?.title ?? 'Salon fotoğrafı',
      description: slide.caption ?? galleryItem?.description ?? '',
      category: galleryItem?.category ?? 'salon',
      categoryName: galleryItem?.categoryName ?? 'Salon',
      slideIndex,
    }];
  }) : [];
  const previewIndex = previewItems.findIndex((item) => item.slideIndex === preview?.slideIndex);

  useLayoutEffect(() => {
    const syncView = () => {
      const query = new URLSearchParams(window.location.search);
      setPreview(null);
      setView(query.get('gorunum') === 'klasik' ? 'klasik' : 'vitrin');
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
    setPreview(null);
    setView(nextView);
  }

  return (
    <>
      <Breadcrumb items={[{ label: 'Fotoğraf galerisi', href: '/galeri' }]} />
      <div className={`container ${styles.gallery}`}>
        <div className={styles.heading}>
          <h1>Fotoğraf galerisi</h1>
          <div className={styles.views} role="group" aria-label="Galeri görünümü">
            <button type="button" aria-pressed={view === 'vitrin'} onClick={() => switchView('vitrin')}>
              <Images size={16} aria-hidden="true" /> <span data-label="Polaroid vitrin">Polaroid vitrin</span>
            </button>
            <button type="button" aria-pressed={view === 'klasik'} onClick={() => switchView('klasik')}>
              <Grid2X2 size={16} aria-hidden="true" /> <span data-label="Fotoğraf ızgarası">Fotoğraf ızgarası</span>
            </button>
          </div>
        </div>

      </div>

      {view === null ? (
        <section className={styles.pending} aria-busy="true"><SectionSkeleton layout="carousel" /></section>
      ) : view === 'vitrin' ? (
        <section className={styles.carousel} aria-label="Polaroid fotoğraf vitrini">
          <PolaroidLineCarousel
            className={styles.viewEntrance}
            onOpenPhoto={(slideIndex, trigger) => setPreview({ slideIndex, trigger })}
            slides={venueSlides.map((slide) => ({
              ...slide,
              blurDataURL: galleryItems.find((item) => item.src === slide.image)?.blurDataURL,
            }))}
            height="clamp(430px, 57vh, 565px)" cardWidth={270} sag={22} topOffset={23} swing={1.05}
            autoplay={0} background="transparent" string="var(--color-text-muted)" />
        </section>
      ) : (
        <div className={`container ${styles.gridEntrance}`}><GalleryGrid items={galleryItems} /></div>
      )}

      {view === 'vitrin' && preview && previewIndex >= 0 && (
        <GalleryLightbox items={previewItems}
          preview={{ index: previewIndex, trigger: preview.trigger, onClose: () => setPreview(null) }} />
      )}

      <div className={`container ${styles.following}`}>
        {children}
        <div className={styles.visit}>
          <Link href="/iletisim#randevu-formu">Salonu yerinde görün <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </>
  );
}
