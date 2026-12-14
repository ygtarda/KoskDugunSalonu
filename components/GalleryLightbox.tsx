'use client';

import { useLayoutEffect, useRef, useState, useSyncExternalStore, type TouchEvent } from 'react';
import PhotoRetry, { useReconnect } from './PhotoRetry';
import { MediaSkeleton } from './Skeleton';
import { useLimitedDownloads } from './connection';
import { remember, visit } from './VisitMemory';
import LoadingImage from './LoadingImage';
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

type PhotoOpening = NonNullable<GalleryLightboxProps['preview']>;

const mobileGridQuery = '(max-width: 680px)';
const photosPerPage = 6;

function subscribeToMobileGrid(onChange: () => void) {
  const query = window.matchMedia(mobileGridQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export default function GalleryLightbox({ items, preview }: GalleryLightboxProps) {
  const [opened, setOpened] = useState<Omit<PhotoOpening, 'onClose'> | null>(null);
  const selection = preview ?? opened;
  const isMobileGrid = useSyncExternalStore(
    subscribeToMobileGrid,
    () => window.matchMedia(mobileGridQuery).matches,
    () => false,
  );
  const [page, setPage] = useState(() => visit().grid ?? 0);
  const gridStart = useRef<HTMLDivElement>(null);
  const lastPage = Math.max(0, Math.ceil(items.length / photosPerPage) - 1);
  const currentPage = Math.min(page, lastPage);
  const firstIndex = isMobileGrid ? currentPage * photosPerPage : 0;
  const visibleItems = isMobileGrid ? items.slice(firstIndex, firstIndex + photosPerPage) : items;

  function changePage(next: number) {
    remember({ grid: next });
    setPage(next);
    gridStart.current?.focus();
  }

  return (
    <div>
      {!preview && (
        <div ref={gridStart} className={styles.gridStart} tabIndex={-1} role="region" aria-label="Fotoğraf ızgarası">
          <div key={firstIndex} className={styles.galleryGrid}>
            {visibleItems.map((item, idx) => (
              <div
                key={item.id}
                className={styles.galleryCard}
              >
                <div className={styles.cardMediaWrapper}>
                  <LoadingImage
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="(max-width: 1024px) 45vw, (max-width: 1200px) 30vw, 370px"
                    className={styles.cardImage}
                    priority={idx === 0 && firstIndex === 0}
                    loading={idx === 0 && firstIndex === 0 ? 'eager' : 'lazy'}
                    placeholder={item.blurDataURL ? 'blur' : 'empty'}
                    blurDataURL={item.blurDataURL}
                  />
                </div>
                <div className={styles.cardFooter}>
                  <h2 className={styles.cardTitle}>{item.title}</h2>
                  <button type="button" className={styles.cardActionLink}
                    aria-label={`${item.title} fotoğrafını büyüt`}
                    onClick={(event) => setOpened({ index: firstIndex + idx, trigger: event.currentTarget })}>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {isMobileGrid && lastPage > 0 && (
            <nav className={styles.pagination} aria-label="Galeri sayfaları">
              <button type="button" onClick={() => changePage(currentPage - 1)} disabled={currentPage === 0} aria-label="Önceki sayfa">
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span role="status">Sayfa {currentPage + 1} / {lastPage + 1}</span>
              <button type="button" onClick={() => changePage(currentPage + 1)} disabled={currentPage === lastPage} aria-label="Sonraki sayfa">
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      )}
      {selection && (
        <PhotoDialog items={items} index={selection.index} trigger={selection.trigger}
          onClose={preview?.onClose ?? (() => setOpened(null))} />
      )}
    </div>
  );
}

interface Frame {
  index: number;
  src: string;
  key: string;
}

function makeFrame(index: number, src: string): Frame {
  return { index, src, key: JSON.stringify([index, src]) };
}

function PhotoDialog({ items, index, trigger, onClose }: PhotoOpening & { items: GalleryItem[] }) {
  const [requestedIndex, setRequestedIndex] = useState(index);
  const [visible, setVisible] = useState<Frame | null>(null);
  const [decoded, setDecoded] = useState<Record<string, HTMLImageElement>>({});
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const scrollY = window.scrollY;
    const { body, documentElement } = document;
    const originalPosition = body.style.position;
    const originalTop = body.style.top;
    const originalWidth = body.style.width;
    const originalOverflow = documentElement.style.overflow;

    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    documentElement.style.overflow = 'hidden';

    return () => {
      dialog.close();
      body.style.position = originalPosition;
      body.style.top = originalTop;
      body.style.width = originalWidth;
      documentElement.style.overflow = originalOverflow;
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  function wrapIndex(next: number) {
    return (next + items.length) % items.length;
  }

  function move(step: -1 | 1) {
    setRequestedIndex((current) => wrapIndex(current + step));
  }

  function resolveFrame(photoIndex: number) {
    const photo = items[photoIndex];
    const primary = makeFrame(photoIndex, photo.src);
    return failed[primary.key] && photo.fallbackSrc ? makeFrame(photoIndex, photo.fallbackSrc) : primary;
  }

  const requested = resolveFrame(requestedIndex);
  const requestedImage = decoded[requested.key];
  const requestFailed = Boolean(failed[requested.key]);
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  function retry() {
    setAttempts(previous => ({ ...previous, [requested.key]: (previous[requested.key] ?? 0) + 1 }));
    setFailed(previous => ({ ...previous, [requested.key]: false }));
  }
  useReconnect(requestFailed, retry);
  const pending = visible?.key !== requested.key && !requestFailed;

  // Keep the decoded element mounted so its pixels and metadata can be committed together.
  useLayoutEffect(() => {
    if (visible?.key === requested.key || !requestedImage?.isConnected) return;
    setVisible({ index: requestedIndex, src: requested.src, key: requested.key });
  }, [requestedIndex, requested.src, requested.key, requestedImage, visible?.key]);

  const limited = useLimitedDownloads();
  const frames = new Map<string, Frame>();
  const neighbors = limited || !visible ? [] : [resolveFrame(wrapIndex(requestedIndex - 1)), resolveFrame(wrapIndex(requestedIndex + 1))];
  [requested, ...neighbors, ...(visible ? [visible] : [])].forEach((frame) => frames.set(frame.key, frame));

  async function markReady(frame: Frame, image: HTMLImageElement) {
    // Next/Image also decodes before dispatching onLoad. Check the actual element and
    // source so an old request cannot promote a newly mounted or resized image.
    const actualSource = image.currentSrc;
    try {
      await image.decode();
    } catch {
      if (image.isConnected && actualSource === image.currentSrc && !image.naturalWidth) {
        setFailed(photos => ({ ...photos, [frame.key]: true }));
        return;
      }
    }
    if (image.isConnected && actualSource === image.currentSrc && image.naturalWidth > 0) {
      setDecoded((photos) => photos[frame.key] === image ? photos : { ...photos, [frame.key]: image });
    }
  }

  function swipeEnd(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const distance = end.clientX - start.x;
    if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(end.clientY - start.y)) {
      move(distance < 0 ? 1 : -1);
    }
  }

  const photo = visible ? items[visible.index] : null;

  return (
    <dialog ref={dialogRef} className={styles.lightboxModal} aria-label="Fotoğraf görüntüleyici"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div className={styles.lightboxContainer}>
        <div className={styles.lightboxSidebar}>
          <div className={styles.sidebarHeader}>
            <div className={styles.counterText}>
              <span className={styles.counterCurrent}>{visible ? String(visible.index + 1).padStart(2, '0') : '—'}</span>
              <span className={styles.counterDivider}>/</span>
              <span className={styles.counterTotal}>{String(items.length).padStart(2, '0')}</span>
            </div>
            <button ref={closeRef} type="button" className={styles.closeBtn} onClick={onClose} aria-label="Kapat">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className={styles.sidebarBody}>
            <span className={styles.sidebarCategory}>{photo?.categoryName}</span>
            <h2 className={styles.sidebarTitle} aria-live="polite">{photo?.title ?? 'Fotoğraf'}</h2>
            <p className={styles.sidebarDesc}>{photo?.description}</p>
            <div className={styles.desktopDetails}>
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

              <div className={styles.actionCard}>
                <a
                  href="tel:+905382969079"
                  className="btn btn-enquiry"
                >
                  <Phone size={16} aria-hidden="true" />
                  <span>Telefon ile Arayın</span>
                </a>
                <Link
                  href="/iletisim#randevu-formu"
                  className="btn btn-outline"
                  onClick={onClose}
                >
                  <CalendarCheck size={16} aria-hidden="true" />
                  <span>Randevu & Müsaitlik</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.lightboxStage}
          onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchEnd={swipeEnd}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          {Array.from(frames.values(), (frame) => {
            const item = items[frame.index];
            const shown = frame.key === visible?.key;
            const isRequested = frame.key === requested.key;
            const [width, height] = (item.aspectRatio ?? '3/4').split('/').map(Number);
            return (
              <div key={frame.key} className={styles.imageCanvas} data-visible={shown} aria-hidden={!shown}>
                <LoadingImage key={attempts[frame.key] ?? 0} retryMode="parent" showSkeleton={false} src={frame.src} alt={shown ? item.title : ''} width={width * 320} height={height * 320}
                  sizes="(max-width: 680px) calc(100vw - 52px), (max-width: 959px) 600px, (max-width: 1128px) 55vw, 660px"
                  className={styles.stageImage} loading="eager" fetchPriority={isRequested ? 'high' : 'low'}
                  draggable={false}
                  onLoad={(event) => { void markReady(frame, event.currentTarget); }}
                  onError={() => setFailed((photos) => ({ ...photos, [frame.key]: true }))} />
              </div>
            );
          })}
          {pending && !visible && <MediaSkeleton />}
          {pending && (
            <div className={`${styles.loadingSpinner} ${visible ? styles.pendingPhoto : ''}`} role="status">
              <span className={styles.spinnerRing} aria-hidden="true" />
              Fotoğraf yükleniyor
            </div>
          )}
          {requestFailed && <PhotoRetry retry={retry} label={items[requested.index].title} />}
          {requestFailed && (
            <p className={styles.photoError} role="status">Fotoğraf yüklenemedi.</p>
          )}
        </div>
        <div className={styles.stageNavigation}>
          <button type="button" className={`${styles.stageArrow} ${styles.stageArrowPrev}`}
            aria-label="Önceki fotoğraf" onClick={() => move(-1)} disabled={items.length < 2}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className={`${styles.stageArrow} ${styles.stageArrowNext}`}
            aria-label="Sonraki fotoğraf" onClick={() => move(1)} disabled={items.length < 2}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
