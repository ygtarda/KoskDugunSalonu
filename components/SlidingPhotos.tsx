'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import styles from './SlidingPhotos.module.css';

type Photo = { image: StaticImageData; alt: string };
type Frame = { current: number; outgoing: { index: number; direction: -1 | 1 } | null };

export default function SlidingPhotos({ photos, active, direction, sizes, className, priority = false, onDisplayed }: {
  photos: Photo[];
  active: number;
  direction: -1 | 0 | 1;
  sizes: string;
  className: string;
  priority?: boolean;
  onDisplayed?: (index: number) => void;
}) {
  const [frame, setFrame] = useState<Frame>({ current: active, outgoing: null });
  const [loads, setLoads] = useState<Record<number, 'ready' | 'failed'>>({});
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const { current, outgoing } = frame;

  // Keep both images in place until the new one is decoded, then finish the slide before handling another selection.
  if (active !== current && !outgoing && (direction === 0 || loads[active] === 'ready')) {
    setFrame({ current: active, outgoing: direction === 0 ? null : { index: current, direction } });
  }

  useLayoutEffect(() => {
    onDisplayed?.(current);
  }, [current, onDisplayed]);

  useLayoutEffect(() => {
    if (!outgoing) return;
    const incomingSlide = slides.current[current];
    const outgoingSlide = slides.current[outgoing.index];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finish = () => setFrame({ current, outgoing: null });

    if (!incomingSlide?.animate || !outgoingSlide || motion.matches) {
      finish();
      return;
    }

    const timing = { duration: 500, easing: 'cubic-bezier(.38, .08, .2, 1)', fill: 'both' } as const;
    const distance = outgoing.direction * 100;
    const enter = incomingSlide.animate([
      { transform: `translateX(${distance}%)` }, { transform: 'translateX(0)' },
    ], timing);
    const exit = outgoingSlide.animate([
      { transform: 'translateX(0)' }, { transform: `translateX(${-distance}%)` },
    ], timing);
    enter.onfinish = finish;

    function respectMotionPreference() {
      if (motion.matches) finish();
    }

    motion.addEventListener('change', respectMotionPreference);
    return () => {
      enter.onfinish = null;
      enter.cancel();
      exit.cancel();
      motion.removeEventListener('change', respectMotionPreference);
    };
  }, [current, outgoing]);

  const waiting = active !== current && !loads[active];
  const failed = active !== current && loads[active] === 'failed';

  return (
    <div className={className} aria-busy={waiting}>
      {photos.map(({ image, alt }, index) => {
        const visible = index === current || index === outgoing?.index;
        const selected = index === active;
        if (!visible && !selected && loads[index] !== 'ready') return null;

        const eager = (priority && index === 0) || (selected && (priority || direction !== 0));
        return (
          <div key={image.src} ref={(element) => { slides.current[index] = element; }}
            className={styles.slide} data-visible={visible} hidden={!visible && !selected}
            aria-hidden={index !== current}>
            <Image src={image} alt={alt} fill sizes={sizes} placeholder="blur"
              priority={priority && index === 0} loading={eager ? 'eager' : 'lazy'}
              onLoad={() => setLoads((previous) => ({ ...previous, [index]: 'ready' }))}
              onError={() => setLoads((previous) => ({ ...previous, [index]: 'failed' }))} />
          </div>
        );
      })}
      {(waiting || failed) && (
        <span className={styles.status} role="status">
          {failed ? 'Fotoğraf yüklenemedi' : 'Fotoğraf yükleniyor'}
        </span>
      )}
    </div>
  );
}
