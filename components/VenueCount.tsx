'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './VenueCount.module.css';

export default function VenueCount({ value, decimals }: { value: number; decimals: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState<number | null>(null);
  const format = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    let frame: number;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (motion.matches) return;
      setCount(0);
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / 1350);
        if (motion.matches || progress >= 1) {
          setCount(null);
          return;
        }
        setCount(value * (1 - (1 - progress) ** 3));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className={styles.count}>
      <span className={count === null ? undefined : styles.reserve}>{format.format(value)}</span>
      {count !== null && <span aria-hidden="true">{format.format(count)}</span>}
    </span>
  );
}
