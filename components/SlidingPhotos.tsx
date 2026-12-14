'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { StaticImageData } from 'next/image';
import { useLimitedDownloads } from './connection';
import PhotoRetry, { useReconnect } from './PhotoRetry';
import LoadingImage from './LoadingImage';
import styles from './SlidingPhotos.module.css';

type Photo = { image: StaticImageData; alt: string };
export type Frame = {
  current: number;
  outgoing: { index: number; direction: -1 | 1; resume?: { time: number; reversed: boolean } } | null;
};
const slideTiming = { duration: 500, easing: 'cubic-bezier(.38, .08, .2, 1)', fill: 'both' } as const;

export default function SlidingPhotos({
  photos, active, direction, sizes, className, priority = false, transition = 'slide', warmOnIdle = false, onFrame,
}: {
  photos: Photo[];
  active: number;
  direction: -1 | 0 | 1;
  sizes: string;
  className: string;
  priority?: boolean;
  transition?: 'slide' | 'vertical-slide';
  warmOnIdle?: boolean;
  onFrame?: (frame: Frame) => void;
}) {
  const [frame, setFrame] = useState<Frame>({ current: active, outgoing: null });
  const [loads, setLoads] = useState<Record<number, 'ready' | 'failed'>>({});
  const [canWarm, setCanWarm] = useState(false);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const verticalAnimation = useRef<Animation | null>(null);
  const { current, outgoing } = frame;
  const failed = loads[active] === 'failed';

  const limited = useLimitedDownloads();
  const [attempts, setAttempts] = useState<Record<number, number>>({});
  function retry() {
    setAttempts(previous => ({ ...previous, [active]: (previous[active] ?? 0) + 1 }));
    setLoads(previous => {
      const next = { ...previous };
      delete next[active];
      return next;
    });
  }
  useReconnect(failed, retry);
  const currentReady = loads[current] === 'ready';
  useEffect(() => {
    if (!warmOnIdle || !currentReady || canWarm) return;
    if (limited) return;
    const start = () => setCanWarm(true);
    if (typeof window.requestIdleCallback === 'function') {
      const idle = window.requestIdleCallback(start, { timeout: 1000 });
      return () => window.cancelIdleCallback(idle);
    }
    const timeout = window.setTimeout(start, 250);
    return () => window.clearTimeout(timeout);
  }, [warmOnIdle, currentReady, canWarm, limited]);

  // Keep both images in place until the new one is decoded.
  if (active !== current && !outgoing && (direction === 0 || loads[active] === 'ready')) {
    const slideDirection = transition === 'vertical-slide' ? (active > current ? 1 : -1) : direction;
    setFrame({ current: active, outgoing: slideDirection === 0 ? null : { index: current, direction: slideDirection } });
  }

  useLayoutEffect(() => {
    onFrame?.(failed ? { current: active, outgoing: null } : frame);
  }, [active, failed, frame, onFrame]);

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

    const [enter, exit] = animatePair(incomingSlide, outgoingSlide, outgoing, transition === 'vertical-slide');
    verticalAnimation.current = enter;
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
  // Work through nearby services one at a time after the visible image has decoded.
  const warming = canWarm && !limited && !waiting && !outgoing
    ? [(active + 1) % photos.length, (active + photos.length - 1) % photos.length]
      .find(index => index !== current && loads[index] === undefined)
    : undefined;

  return (
    <div className={className} data-transition={transition} aria-busy={waiting || !loads[current]}>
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
            <LoadingImage key={attempts[index] ?? 0} retryMode="parent" showSkeleton={index === current && !outgoing} src={image} alt={alt} fill sizes={sizes} placeholder="blur"
              priority={priority && index === 0} loading={eager || background ? 'eager' : 'lazy'}
              fetchPriority={background && !selected ? 'low' : undefined}
              onLoad={() => setLoads((previous) => ({ ...previous, [index]: 'ready' }))}
              onError={() => setLoads((previous) => ({ ...previous, [index]: 'failed' }))} />
          </div>
        );
      })}
      {failed && <PhotoRetry retry={retry} label={photos[active].alt} />}
      {(waiting || failed) && (
        <span className={styles.status} role="status">
          {failed ? 'Fotoğraf yüklenemedi' : 'Fotoğraf yükleniyor'}
        </span>
      )}
    </div>
  );
}

function animatePair(incoming: Element, previous: Element, outgoing: NonNullable<Frame['outgoing']>, vertical: boolean) {
  const axis = vertical ? 'Y' : 'X';
  const distance = outgoing.direction * 100;
  const center = { transform: `translate${axis}(0)` };
  const entry = { transform: `translate${axis}(${distance}%)` };
  const departure = { transform: `translate${axis}(${-distance}%)` };
  const { resume } = outgoing;
  const enter = incoming.animate(resume?.reversed ? [center, entry] : [entry, center], slideTiming);
  const exit = previous.animate(resume?.reversed ? [departure, center] : [center, departure], slideTiming);
  if (resume) {
    for (const animation of [enter, exit]) {
      animation.playbackRate = resume.reversed ? -1 : 1;
      animation.currentTime = resume.time;
    }
  }
  return [enter, exit];
}

export function SlidingCopy({ frame, children, vertical = false, className = '' }: {
  frame: Frame;
  children: ReactNode[];
  vertical?: boolean;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const { current, outgoing } = frame;

  useLayoutEffect(() => {
    const items = container.current?.children;
    if (!items || !outgoing || !items[current]?.animate || !items[outgoing.index]
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animations = animatePair(items[current], items[outgoing.index], outgoing, vertical);
    return () => animations.forEach(animation => animation.cancel());
  }, [current, outgoing, vertical]);

  return (
    <div ref={container} className={`${styles.copyTrack} ${className}`} data-moving={!!outgoing}>
      {children.map((child, index) => (
        <div key={index} hidden={index !== current && index !== outgoing?.index}
          ref={element => { if (element) element.inert = index !== current; }}>
          {child}
        </div>
      ))}
    </div>
  );
}
