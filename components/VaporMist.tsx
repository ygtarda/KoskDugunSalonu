'use client';

import type { CSSProperties, ReactNode } from 'react';
import styles from './VaporMist.module.css';

export type VaporPhase = 'idle' | 'vaporized' | 'coalescing';

interface Wisp {
  x: string;
  y: string;
  dx: string;
  dy: string;
  size: number;
  delay: string;
  peak: number;
  endScale: number;
  mote?: boolean;
}

const ROUND_WISPS: Wisp[] = [
  { x: '50%', y: '50%', dx: '-34px', dy: '-54px', size: 30, delay: '0ms', peak: 0.72, endScale: 2.1 },
  { x: '42%', y: '46%', dx: '26px', dy: '-62px', size: 26, delay: '45ms', peak: 0.66, endScale: 1.95 },
  { x: '58%', y: '54%', dx: '-12px', dy: '-70px', size: 34, delay: '80ms', peak: 0.62, endScale: 2.25 },
  { x: '48%', y: '60%', dx: '40px', dy: '-36px', size: 22, delay: '30ms', peak: 0.58, endScale: 1.85 },
  { x: '52%', y: '44%', dx: '-46px', dy: '-24px', size: 24, delay: '95ms', peak: 0.52, endScale: 1.8 },
  { x: '38%', y: '40%', dx: '-22px', dy: '-48px', size: 6, delay: '20ms', peak: 0.92, endScale: 0.4, mote: true },
  { x: '62%', y: '48%', dx: '32px', dy: '-52px', size: 5, delay: '70ms', peak: 0.95, endScale: 0.35, mote: true },
  { x: '50%', y: '38%', dx: '4px', dy: '-66px', size: 7, delay: '110ms', peak: 0.85, endScale: 0.3, mote: true },
];

const PILL_WISPS: Wisp[] = [
  { x: '18%', y: '52%', dx: '-28px', dy: '-52px', size: 36, delay: '0ms', peak: 0.7, endScale: 2.15 },
  { x: '38%', y: '46%', dx: '-8px', dy: '-68px', size: 42, delay: '50ms', peak: 0.66, endScale: 2.25 },
  { x: '62%', y: '50%', dx: '18px', dy: '-62px', size: 38, delay: '35ms', peak: 0.68, endScale: 2.2 },
  { x: '84%', y: '54%', dx: '36px', dy: '-44px', size: 32, delay: '85ms', peak: 0.6, endScale: 2.0 },
  { x: '50%', y: '60%', dx: '2px', dy: '-42px', size: 44, delay: '95ms', peak: 0.56, endScale: 2.1 },
  { x: '24%', y: '40%', dx: '-18px', dy: '-58px', size: 6, delay: '25ms', peak: 0.92, endScale: 0.35, mote: true },
  { x: '54%', y: '36%', dx: '10px', dy: '-74px', size: 7, delay: '65ms', peak: 0.95, endScale: 0.35, mote: true },
  { x: '78%', y: '42%', dx: '28px', dy: '-54px', size: 5, delay: '105ms', peak: 0.9, endScale: 0.3, mote: true },
];

export default function VaporShell({
  phase,
  shape,
  className,
  children,
}: {
  phase: VaporPhase;
  shape: 'round' | 'pill';
  className?: string;
  children: ReactNode;
}) {
  const wisps = shape === 'round' ? ROUND_WISPS : PILL_WISPS;

  return (
    <span
      className={className ? `${styles.shell} ${className}` : styles.shell}
      data-vapor={phase}
      data-shape={shape}
    >
      <span className={styles.body}>{children}</span>
      <span className={styles.mist} aria-hidden="true">
        <span className={styles.halo} />
        {wisps.map((w, i) => (
          <span
            key={i}
            className={w.mote ? `${styles.wisp} ${styles.mote}` : styles.wisp}
            style={
              {
                left: w.x,
                top: w.y,
                width: `${w.size}px`,
                height: `${w.size}px`,
                '--dx': w.dx,
                '--dy': w.dy,
                '--delay': w.delay,
                '--peak': w.peak,
                '--end-scale': w.endScale,
              } as CSSProperties
            }
          />
        ))}
      </span>
    </span>
  );
}
