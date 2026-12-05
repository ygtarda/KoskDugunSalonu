'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, ChevronLeft, ChevronRight, ArrowUpRight, Phone, CalendarCheck } from 'lucide-react';
import styles from './GalleryLightbox.module.css';

export interface GalleryItem {
  id: string;
  category: string;
  categoryName: string;
  title: string;
  description: string;
  src: string;
  fallbackSrc?: string;
  blurDataURL?: string;
  dimensions?: string;
  aspectRatio?: '3/4' | '9/16' | '16/9' | '4/3' | '1/1';
  isPortrait?: boolean;
}

interface GalleryLightboxProps {
  items: GalleryItem[];
  preview?: { index: number; trigger: HTMLButtonElement; onClose: () => void };
}

const categories = [
  { id: 'all', label: 'Tüm fotoğraflar' },
  { id: 'salon', label: 'Kapalı Salon & Mimari' },
  { id: 'sahne', label: 'Sahne & Işık Şovları' },
  { id: 'dans', label: 'İlk Dans & Özel Anlar' },
  { id: 'ozel', label: 'Nişan, Nikah & Karşılama' },
  { id: 'masa', label: 'Masa Düzeni & Detaylar' },
];

export default function GalleryLightbox({ items, preview }: GalleryLightboxProps) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(preview?.index ?? null);
  const [loadedPhotos, setLoadedPhotos] = useState<Record<string, string>>({});
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const [visibleIdx, setVisibleIdx] = useState<number | null>(null);

  // Touch swipe support on mobile
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const filteredItems = activeCategory === 'all'
    ? items
    : items.filter((item) => item.category === activeCategory);

  const triggerRef = useRef<HTMLButtonElement>(preview?.trigger ?? null);
  const modalRef = useRef<HTMLDivElement>(null);

  const handleOpen = (idx: number, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setSelectedIdx(idx);
    setVisibleIdx(null);
    setFailedPhotos({});
  };

  const closePreview = preview?.onClose;
  const handleClose = useCallback(() => {
    if (closePreview) closePreview();
    else setSelectedIdx(null);
  }, [closePreview]);

  const handlePrev = useCallback(() => {
    if (selectedIdx === null) return;
    setSelectedIdx((prev) => (prev! > 0 ? prev! - 1 : filteredItems.length - 1));
  }, [selectedIdx, filteredItems.length]);

  const handleNext = useCallback(() => {
    if (selectedIdx === null) return;
    setSelectedIdx((prev) => (prev! < filteredItems.length - 1 ? prev! + 1 : 0));
  }, [selectedIdx, filteredItems.length]);

  const isOpen = selectedIdx !== null;

  // Lock the page for the duration of the modal.
  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    const originalBodyPosition = document.body.style.position;
    const originalBodyTop = document.body.style.top;
    const originalBodyWidth = document.body.style.width;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.position = originalBodyPosition;
      document.body.style.top = originalBodyTop;
      document.body.style.width = originalBodyWidth;
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.scrollTo(0, scrollY);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'Tab') {
        const buttons = modalRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]');
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrev, handleNext, handleClose]);

  useEffect(() => {
    if (!isOpen || !modalRef.current) return;

    const modalEl = modalRef.current;
    const focusableElements = modalEl.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }
  }, [isOpen]);

  // Touch Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const diffX = touchStartX.current - touchEndX.current;
      if (diffX > 50) {
        handleNext();
      } else if (diffX < -50) {
        handlePrev();
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const requestedItem = selectedIdx === null ? null : filteredItems[selectedIdx];
  const displayIndex = requestedItem && loadedPhotos[requestedItem.id] ? selectedIdx : visibleIdx;
  const currentItem = (displayIndex === null ? null : filteredItems[displayIndex]) ?? requestedItem;
  function photoSource(item: GalleryItem) {
    return failedPhotos[item.src] && item.fallbackSrc ? item.fallbackSrc : item.src;
  }

  const requestFailed = requestedItem && failedPhotos[photoSource(requestedItem)];
  const pending = requestedItem && !loadedPhotos[requestedItem.id] && !requestFailed;

  useEffect(() => {
    if (requestedItem && loadedPhotos[requestedItem.id]) setVisibleIdx(selectedIdx);
  }, [loadedPhotos, requestedItem, selectedIdx]);

  const stageItems = selectedIdx === null ? [] : Array.from(new Set([
      displayIndex ?? selectedIdx,
      selectedIdx,
      (selectedIdx + 1) % filteredItems.length,
      (selectedIdx - 1 + filteredItems.length) % filteredItems.length,
  ])).map((index) => filteredItems[index]).filter(Boolean);

  return (
    <div>
      {!preview && (<>
      <div className={styles.filterBarWrapper}>
        <div className={styles.filterBar}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCategory === cat.id}
              className={`${styles.filterBtn} ${activeCategory === cat.id ? styles.filterBtnActive : ''}`}
              onClick={() => {
                setActiveCategory(cat.id);
                setSelectedIdx(null);
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 16:9 Cinematic Gallery Grid */}
      <div className={styles.galleryGrid}>
        {filteredItems.map((item, idx) => (
          <div
            key={item.id}
            className={styles.galleryCard}
          >
            {/* 16:9 Cinematic Image Container */}
            <div className={styles.cardMediaWrapper}>
              <Image
                src={item.src}
                alt={item.title}
                fill
                sizes="(max-width: 680px) 90vw, (max-width: 1024px) 45vw, (max-width: 1200px) 30vw, 370px"
                className={styles.cardImage}
                priority={idx === 0}
                loading={idx === 0 ? 'eager' : 'lazy'}
                placeholder={item.blurDataURL ? 'blur' : 'empty'}
                blurDataURL={item.blurDataURL}
              />
            </div>
            <div className={styles.cardFooter}>
              <h2 className={styles.cardTitle}>{item.title}</h2>
              <button type="button" className={styles.cardActionLink}
                aria-label={`${item.title} fotoğrafını büyüt`}
                onClick={(event) => handleOpen(idx, event.currentTarget)}>
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      </>)}

      {/* Split Lightbox Modal (Refined Warm Editorial Luxury) */}
      {isOpen && currentItem && (
        <div
          ref={modalRef}
          className={styles.lightboxModal}
          role="dialog"
          aria-modal="true"
          aria-label={`${currentItem.title} Detay Modalı`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Ambient Backdrop */}
          <div className={styles.lightboxBackdrop} onClick={handleClose} />

          {/* Split Container: Left Photo Stage, Right Editorial Panel */}
          <div className={styles.lightboxContainer}>
            {/* Left: Photographic Stage */}
            <div className={styles.lightboxStage}>
              {pending && (
                <div className={styles.loadingSpinner} role="status" aria-label="Fotoğraf yükleniyor">
                  <div className={styles.spinnerRing} />
                </div>
              )}

              {stageItems.map((item) => {
                const shown = item.id === currentItem.id && Boolean(loadedPhotos[item.id]);
                const src = loadedPhotos[item.id] || photoSource(item);
                return (
                  <div key={item.id} className={shown ? styles.imageCanvas : styles.preparingPhoto}>
                    <Image
                      src={src}
                      alt={shown ? item.title : ''}
                      width={item.aspectRatio === '9/16' ? 1440 : 1920}
                      height={2560}
                      sizes="(max-width: 959px) 92vw, (max-width: 1100px) 61vw, 660px"
                      className={styles.stageImage}
                      loading="eager"
                      fetchPriority={item.id === requestedItem?.id ? 'high' : 'low'}
                      onLoad={() => setLoadedPhotos((photos) => photos[item.id] ? photos : { ...photos, [item.id]: src })}
                      onError={() => setFailedPhotos((photos) => photos[src] ? photos : { ...photos, [src]: true })}
                    />
                  </div>
                );
              })}
              {requestFailed && (
                <p className={styles.photoError} role="status">Bu fotoğraf yüklenemedi.</p>
              )}

              {/* Floating Stage Nav Arrows */}
              <button
                type="button"
                className={`${styles.stageArrow} ${styles.stageArrowPrev}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Önceki Fotoğraf"
                title="Önceki (←)"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className={`${styles.stageArrow} ${styles.stageArrowNext}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Sonraki Fotoğraf"
                title="Sonraki (→)"
              >
                <ChevronRight size={22} />
              </button>
            </div>

            {/* Right: Clean Editorial Information & Actions Panel */}
            <div className={styles.lightboxSidebar}>
              {/* Top Row: Counter & Close */}
              <div className={styles.sidebarHeader}>
                <div className={styles.counterText}>
                  <span className={styles.counterCurrent}>
                    {String((displayIndex ?? selectedIdx ?? 0) + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.counterDivider}>/</span>
                  <span className={styles.counterTotal}>
                    {String(filteredItems.length).padStart(2, '0')}
                  </span>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={handleClose}
                  aria-label="Kapat (ESC)"
                  title="Kapat (ESC)"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Middle: Title, Description & Salon Overview */}
              <div className={styles.sidebarBody}>
                <span className={styles.sidebarCategory}>{currentItem.categoryName}</span>
                <h2 className={styles.sidebarTitle}>{currentItem.title}</h2>
                <p className={styles.sidebarDesc}>{currentItem.description}</p>

                {/* Clean Micro Stats (Fitted, No Gimmicks) */}
                <div className={styles.microStatsRow}>
                  <div className={styles.statPill}>
                    <span className={styles.statPillLabel}>Kapasite</span>
                    <strong className={styles.statPillVal}>1.000 Kişi</strong>
                  </div>
                  <div className={styles.statPill}>
                    <span className={styles.statPillLabel}>Tavan</span>
                    <strong className={styles.statPillVal}>Yüksek & Ferah</strong>
                  </div>
                  <div className={styles.statPill}>
                    <span className={styles.statPillLabel}>Park</span>
                    <strong className={styles.statPillVal}>Salon önü</strong>
                  </div>
                </div>

                {/* Tasteful Action Buttons */}
                <div className={styles.actionCard}>
                  <a
                    href="tel:+905382969079"
                    className={styles.phoneActionBtn}
                  >
                    <Phone size={16} />
                    <span>Telefon ile Arayın</span>
                  </a>
                  <Link
                    href="/iletisim?paket=dugun"
                    className={styles.bookingActionBtn}
                    onClick={handleClose}
                  >
                    <CalendarCheck size={16} />
                    <span>Randevu & Müsaitlik</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
