'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import styles from './SlidingPhotos.module.css';

type Photo = { image: StaticImageData; alt: string };
type Frame = {
  current: number;
  outgoing: { index: number; direction: -1 | 1; resume?: { time: number; reversed: boolean } } | null;
};
const slideTiming = { duration: 500, easing: 'cubic-bezier(.38, .08, .2, 1)', fill: 'both' } as const;

export default function SlidingPhotos({
  photos, active, direction, sizes, className, priority = false, transition = 'slide', warmOnIdle = false, onDisplayed,
}: {
  photos: Photo[];
  active: number;
  direction: -1 | 0 | 1;
  sizes: string;
  className: string;
  priority?: boolean;
  transition?: 'slide' | 'vertical-slide';
  warmOnIdle?: boolean;
  onDisplayed?: (index: number) => void;
}) {
  const [frame, setFrame] = useState<Frame>({ current: active, outgoing: null });
  const [loads, setLoads] = useState<Record<number, 'ready' | 'failed'>>({});
  const [canWarm, setCanWarm] = useState(false);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const verticalAnimation = useRef<Animation | null>(null);
  const { current, outgoing } = frame;
  const displayed = transition === 'vertical-slide' && outgoing ? outgoing.index : current;

  const currentReady = loads[current] === 'ready';
  useEffect(() => {
    if (!warmOnIdle || !currentReady || canWarm) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || connection?.effectiveType?.endsWith('2g')) return;
    const start = () => setCanWarm(true);
    if (typeof window.requestIdleCallback === 'function') {
      const idle = window.requestIdleCallback(start, { timeout: 1000 });
      return () => window.cancelIdleCallback(idle);
    }
    const timeout = window.setTimeout(start, 250);
    return () => window.clearTimeout(timeout);
  }, [warmOnIdle, currentReady, canWarm]);

  // Keep both images in place until the new one is decoded.
  if (active !== current && !outgoing && (direction === 0 || loads[active] === 'ready')) {
    const slideDirection = transition === 'vertical-slide' ? (active > current ? 1 : -1) : direction;
    setFrame({ current: active, outgoing: slideDirection === 0 ? null : { index: current, direction: slideDirection } });
  }

  useLayoutEffect(() => {
    onDisplayed?.(displayed);
  }, [displayed, onDisplayed]);

  useLayoutEffect(() => {
    if (!outgoing) return;
    const incomingSlide = slides.current[current];
    const outgoingSlide = slides.current[outgoing.index];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finish = () => setFrame(previous => previous === frame ? { current, outgoing: null } : previous);

    if (!incomingSlide?.animate || !outgoingSlide || motion.matches) {
      finish();
      return;
    }

    const axis = transition === 'vertical-slide' ? 'Y' : 'X';
    const distance = outgoing.direction * 100;
    const center = { transform: `translate${axis}(0)` };
    const entry = { transform: `translate${axis}(${distance}%)` };
    const departure = { transform: `translate${axis}(${-distance}%)` };
    const { resume } = outgoing;
    const enter = incomingSlide.animate(resume?.reversed ? [center, entry] : [entry, center], slideTiming);
    const exit = outgoingSlide.animate(resume?.reversed ? [departure, center] : [center, departure], slideTiming);
    if (transition === 'vertical-slide') {
      verticalAnimation.current = enter;
      if (resume) {
        // Both panels share a timeline. Seeking it (or playing it backward) keeps their edges joined.
        for (const animation of [enter, exit]) {
          animation.playbackRate = resume.reversed ? -1 : 1;
          animation.currentTime = resume.time;
        }
      }
    }
    enter.onfinish = finish;

    function respectMotionPreference() {
      if (motion.matches) finish();
    }

    motion.addEventListener('change', respectMotionPreference);
    return () => {
      enter.onfinish = null;
      enter.cancel();
      exit.cancel();
      if (verticalAnimation.current === enter) verticalAnimation.current = null;
      motion.removeEventListener('change', respectMotionPreference);
    };
  }, [current, frame, outgoing, transition]);

  useLayoutEffect(() => {
    if (transition !== 'vertical-slide' || !outgoing || active === current || loads[active] !== 'ready') return;
    const time = verticalAnimation.current?.currentTime;
    if (typeof time !== 'number') return;

    const returnsToOutgoing = active === outgoing.index;
    const nextDirection = returnsToOutgoing ? -outgoing.direction as -1 | 1 : (active > current ? 1 : -1);
    const changesDirection = nextDirection !== outgoing.direction;
    const reversed = Boolean(outgoing.resume?.reversed) !== changesDirection;
    setFrame({
      current: active,
      outgoing: {
        index: changesDirection ? current : outgoing.index,
        direction: nextDirection,
        resume: { time, reversed },
      },
    });
  }, [active, current, loads, outgoing, transition]);

  const waiting = active !== current && !loads[active];
  const failed = active !== current && loads[active] === 'failed';
  // Work through nearby services one at a time after the visible image has decoded.
  const warming = canWarm && !waiting && !outgoing
    ? Array.from({ length: photos.length - 1 }, (_, offset) => (active + offset + 1) % photos.length)
      .find(index => index !== current && loads[index] === undefined)
    : undefined;

  return (
    <div className={className} data-transition={transition} aria-busy={waiting}>
      {photos.map(({ image, alt }, index) => {
        const visible = index === current || index === outgoing?.index;
        const selected = index === active;
        const background = index === warming;
        if (!visible && !selected && !background && loads[index] !== 'ready') return null;

        const eager = (priority && index === 0) || (selected && (priority || direction !== 0));
        return (
          <div key={image.src} ref={(element) => { slides.current[index] = element; }}
            className={styles.slide} data-visible={visible} data-current={index === current}
            hidden={!visible && !selected && !background}
            aria-hidden={index !== current}>
            <Image src={image} alt={alt} fill sizes={sizes} placeholder="blur"
              priority={priority && index === 0} loading={eager || background ? 'eager' : 'lazy'}
              fetchPriority={background && !selected ? 'low' : undefined}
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
