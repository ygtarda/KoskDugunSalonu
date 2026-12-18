'use client';

import * as React from 'react';
import { useLimitedDownloads } from '../connection';
import { remember, visit } from '../VisitMemory';
import LoadingImage from '@/components/LoadingImage';
import { Maximize2 } from 'lucide-react';

/*
 * Polaroid Line Carousel — instant photos pegged to a sagging string. Drag the
 * line (or use the arrows) and the prints slide along it, swinging on their
 * pegs with the speed you give them and settling back with a little
 * overshoot; even at rest they sway in a light breeze. The one in the middle
 * is the one you're looking at.
 *
 * Drag, click a print, ←/→ and autoplay. Slides without an `image` get a
 * painted landscape, so it works with no assets at all.
 */

export type LandPalette = 'dawn' | 'alpine' | 'dusk' | 'mist';

export type Slide = {
  image?: string;
  blurDataURL?: string;
  title?: string;
  caption?: string;
  alt?: string;
  objectPosition?: string;
  /** Palette and seed of the painted landscape used when `image` is empty. */
  palette?: LandPalette;
  seed?: number;
};

export type PolaroidLineCarouselProps = {
  slides?: Slide[];
  /** Any CSS length. Default 100svh. */
  height?: number | string;
  /** Width of a print in px (it shrinks on narrow screens). */
  cardWidth?: number;
  /** How far the string sags in the middle, px. */
  sag?: number;
  /** How much the prints swing; 0 holds them still. */
  swing?: number;
  /** ms per print; 0 turns autoplay off. It waits while someone is interacting. */
  autoplay?: number;
  /** Distance from top of container to the string anchor points in px. Default: 32 */
  topOffset?: number;
  /** Colour of the string and pegs. */
  string?: string;
  background?: string;
  ink?: string;
  onChange?: (index: number) => void;
  onOpenPhoto?: (index: number, trigger: HTMLButtonElement) => void;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
};

// #region logic
export function wrap(i: number, n: number): number {
  return n ? ((i % n) + n) % n : 0;
}

export function clamp(v: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, v));
}

/** Height of a string sagging by `sag` between (0, y0) and (w, y0), at x. */
export function stringY(x: number, w: number, y0: number, sag: number): number {
  const t = clamp(x / w, 0, 1);
  return y0 + 4 * sag * t * (1 - t);
}

/** One step of a critically damped spring toward target. */
export function springStep(x: number, v: number, target: number, dt: number, k = 70): [number, number] {
  const c = 2 * Math.sqrt(k);
  const nv = v + (k * (target - x) - c * v) * dt;
  return [x + nv * dt, nv];
}

/** One step of a print's swing. lineVel is the prints' on-screen speed (px/s, + = moving right); a print lags behind the motion, is pulled back by gravity and damped. */
export function swingStep(a: number, w: number, lineVel: number, dt: number, gain: number): [number, number] {
  const nw = w + (-38 * a - 4.2 * w + lineVel * 0.0034 * gain) * dt;
  return [clamp(a + nw * dt, -0.6, 0.6), nw];
}

/** Index of the selected print for a line offset. */
export function nearestAt(off: number, spacing: number, n: number): number {
  return clamp(Math.round(off / spacing), 0, Math.max(0, n - 1));
}

export function pad2(n: number): string {
  return n < 10 ? '0' + n : String(n);
}
// #endregion logic

/* ------------------------------------------------------- painted images */

const PALETTES = {
  dawn: { top: '#e7b7a5', bottom: '#f8e8d6', sun: '#fff4df', far: '#d2b2bb', near: '#3a2a3b', mist: '255,240,232' },
  alpine: { top: '#7ea5c8', bottom: '#e3ecf2', sun: '#ffffff', far: '#a9bfd0', near: '#1c3044', mist: '236,244,250' },
  dusk: { top: '#2a2450', bottom: '#ef8d60', sun: '#ffd9a6', far: '#93607c', near: '#18121f', mist: '255,196,160' },
  mist: { top: '#c4d0cb', bottom: '#eef1ec', sun: '#ffffff', far: '#aebcb5', near: '#2c3a33', mist: '246,248,245' },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hexRgb(h: string): [number, number, number] {
  const v = parseInt(h.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function mixRgb(a: string, b: string, t: number): string {
  const A = hexRgb(a);
  const B = hexRgb(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
}

// A layered-ridge landscape: sky, a low sun, five ridges fading into haze with
// mist between them, a tree line on the nearest, film grain. Painted once.
function paintLandscape(seed: number, palette: LandPalette, w = 1600, h = 1000): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return '';
  const P = PALETTES[palette] ?? PALETTES.dawn;
  const r = mulberry32(seed * 104729 + 7);

  const sky = g.createLinearGradient(0, 0, 0, h * 0.72);
  sky.addColorStop(0, P.top);
  sky.addColorStop(1, P.bottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  const sx = w * (0.22 + r() * 0.56);
  const sy = h * (0.26 + r() * 0.16);
  const halo = g.createRadialGradient(sx, sy, 0, sx, sy, w * 0.45);
  halo.addColorStop(0, 'rgba(' + hexRgb(P.sun).join(',') + ',.85)');
  halo.addColorStop(0.08, 'rgba(' + hexRgb(P.sun).join(',') + ',.55)');
  halo.addColorStop(1, 'rgba(' + hexRgb(P.sun).join(',') + ',0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, w, h);
  g.fillStyle = P.sun;
  g.beginPath();
  g.arc(sx, sy, h * 0.045, 0, Math.PI * 2);
  g.fill();

  const layers = 5;
  for (let L = 0; L < layers; L++) {
    const k = L / (layers - 1);
    const base = h * (0.42 + k * 0.4);
    const amp = h * (0.07 + k * 0.1);
    const ph = [r(), r(), r(), r()].map((v) => v * Math.PI * 2);
    const fr = [1.3 + r(), 3.1 + r() * 2, 7 + r() * 4, 17 + r() * 8];
    const ridge = (x: number) => {
      const u = x / w;
      return (
        base -
        amp *
          (0.55 * Math.sin(u * fr[0] + ph[0]) +
            0.28 * Math.sin(u * fr[1] + ph[1]) +
            0.12 * Math.abs(Math.sin(u * fr[2] + ph[2])) +
            0.05 * Math.sin(u * fr[3] + ph[3]))
      );
    };
    const mist = g.createLinearGradient(0, base - amp * 1.4, 0, base + amp * 0.4);
    mist.addColorStop(0, 'rgba(' + P.mist + ',0)');
    mist.addColorStop(1, 'rgba(' + P.mist + ',' + (0.55 - k * 0.35).toFixed(2) + ')');
    g.fillStyle = mist;
    g.fillRect(0, base - amp * 1.4, w, amp * 1.8);
    const body = g.createLinearGradient(0, base - amp, 0, h);
    body.addColorStop(0, mixRgb(P.far, P.near, Math.pow(k, 1.3)));
    body.addColorStop(1, mixRgb(P.far, P.near, Math.min(1, Math.pow(k, 1.3) + 0.18)));
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 6) g.lineTo(x, ridge(x));
    g.lineTo(w, h);
    g.closePath();
    g.fill();
    if (L >= layers - 2) {
      g.fillStyle = mixRgb(P.far, P.near, Math.min(1, Math.pow(k, 1.3) + 0.08));
      for (let x = 0; x < w; x += 7 + r() * 9) {
        if (r() < 0.35) continue;
        const y = ridge(x) + 2;
        const th = h * (0.025 + r() * 0.035) * (0.6 + k);
        const tw = th * 0.32;
        g.beginPath();
        g.moveTo(x, y - th);
        g.lineTo(x + tw, y);
        g.lineTo(x - tw, y);
        g.closePath();
        g.fill();
      }
    }
  }

  const vig = g.createRadialGradient(w / 2, h * 0.45, h * 0.3, w / 2, h / 2, w * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,.32)');
  g.fillStyle = vig;
  g.fillRect(0, 0, w, h);
  const grain = g.getImageData(0, 0, w, h);
  const d = grain.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = (r() - 0.5) * 14;
    d[i] += v;
    d[i + 1] += v;
    d[i + 2] += v;
  }
  g.putImageData(grain, 0, 0);
  return c.toDataURL('image/jpeg', 0.88);
}

const DEFAULT_SLIDES: Slide[] = [
  { title: 'İlk Dans', caption: 'Sis bulutu üzerinde romantik ilk dans anı.', palette: 'dawn', seed: 3 },
  { title: 'Görkemli Sahne', caption: 'Yüksek tavan ve ferah salon mimarisi.', palette: 'alpine', seed: 8 },
  { title: 'Kına Gecesi', caption: 'Mistik mor ışıklar ve özel kına tahtı.', palette: 'dusk', seed: 14 },
  { title: 'Ziyafet Masaları', caption: 'Sıcak amber ışıklar ve zarif masa düzeni.', palette: 'mist', seed: 21 },
  { title: 'Dans Pisti', caption: 'Geniş mermer pistte coşkulu eğlence.', palette: 'dawn', seed: 34 },
  { title: 'Nikah Alanı', caption: '1.000 kişilik davetler için kusursuz alan.', palette: 'alpine', seed: 55 },
];

// Every slide as an image URL; slides without one are painted after mount.
function useSlideImages(slides: Slide[]): string[] {
  const key = slides.map((s) => s.image || (s.palette || 'dawn') + ':' + (s.seed ?? 1)).join('|');
  const [painted, setPainted] = React.useState(() => slides.map(() => ''));
  React.useEffect(() => {
    if (slides.every(slide => slide.image)) return;
    setPainted(slides.map((s, i) => (s.image ? '' : paintLandscape(s.seed ?? i + 1, s.palette || 'dawn'))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return slides.map((s, i) => s.image || painted[i] || '');
}

const PL_CSS = [
  ".pl-root{position:relative;width:100%;overflow:hidden;background:var(--pl-bg);color:var(--pl-ink);user-select:none;-webkit-user-select:none;touch-action:pan-y;outline:none;cursor:grab}",
  "html.dark .pl-root{--pl-paper:var(--color-surface-subtle);--pl-paper-active:var(--color-surface-muted);--pl-photo-bg:var(--color-surface);--pl-caption:var(--color-text-secondary);--pl-edge:var(--color-border-accent);--pl-edge-active:var(--color-champagne);--pl-peg-finish:linear-gradient(90deg,#806344,#b69770 45%,#735638);--pl-control-border:var(--color-text-muted);--pl-detail:var(--color-text-muted)}",
  ".pl-root[data-drag='1']{cursor:grabbing}",
  ".pl-root:focus-visible{box-shadow:inset 0 0 0 2px var(--pl-ink)}",
  ".pl-string{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}",
  ".pl-card{position:absolute;left:var(--container-gutter,16px);top:0;width:var(--pl-cw);transform-origin:50% 0;will-change:transform;cursor:inherit}",
  ".pl-print{margin-top:10px;background:var(--pl-paper,#fbfaf7);padding:10px 10px 0;box-shadow:inset 0 0 0 1px var(--pl-edge,transparent),0 1px 2px rgba(0,0,0,.12),0 18px 30px -16px rgba(0,0,0,.4);transition:transform .5s cubic-bezier(.2,.7,.2,1)}",
  "html.dark .pl-card[data-on='1'] .pl-print{background:var(--pl-paper-active);--pl-edge:var(--pl-edge-active)}",
  ".pl-card[data-on='0'] .pl-print{transform:scale(.9);filter:saturate(.7) brightness(.96)}",
  ".pl-shot{position:relative;aspect-ratio:1;overflow:hidden;background:var(--pl-photo-bg,#d9d5cc)}",
  ".pl-open{position:absolute;inset:auto .35rem .35rem auto;display:grid;place-items:center;width:36px;height:36px;padding:0;border:0;border-radius:50%;background:rgb(32 25 21 / 80%);color:white;cursor:zoom-in}",
  ".pl-open:focus-visible{outline:2px solid var(--color-champagne);outline-offset:-3px}",
  ".pl-shot img, .pl-shot .pl-img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;display:block;pointer-events:none}",
  ".pl-note{min-height:54px;display:grid;place-items:center;padding:8px 4px;text-align:center;font:italic 400 15px/1.2 var(--font-serif, ui-serif),Georgia,'Times New Roman',serif;color:var(--pl-caption,#3b3833);text-wrap:balance;overflow-wrap:anywhere}",
  ".pl-peg{position:absolute;left:50%;top:0;width:10px;height:26px;margin-left:-5px;border-radius:2px;background:var(--pl-peg-finish,linear-gradient(90deg,#c9a67a,#e3c9a1 45%,#b8915f));box-shadow:0 2px 3px rgba(0,0,0,.25)}",
  ".pl-peg::after{content:'';position:absolute;left:4px;top:8px;width:2px;height:7px;background:rgba(80,60,30,.45);border-radius:1px}",
  ".pl-bar{position:absolute;left:clamp(16px,4vw,56px);right:clamp(16px,4vw,90px);bottom:clamp(20px,4vh,44px);display:flex;align-items:center;gap:clamp(8px,2vw,16px);cursor:default;max-width:calc(100vw - 32px);box-sizing:border-box}",
  ".pl-cap{min-width:0;flex:1;overflow:hidden}",
  ".pl-cap>*{display:block;animation:pl-in .55s cubic-bezier(.2,.8,.2,1) both}",
  ".pl-title{font:500 clamp(16px,2vw,24px)/1.15 var(--font-serif, ui-serif),Georgia,'Times New Roman',serif;overflow-wrap:anywhere}",
  ".pl-sub{margin-top:4px;font:400 13px/1.4 var(--font-sans, ui-sans-serif),system-ui,sans-serif;color:var(--pl-detail,var(--pl-muted));overflow-wrap:anywhere}",
  ".pl-count{font:500 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.14em;color:var(--pl-detail,var(--pl-muted));flex-shrink:0}",
  ".pl-count b{color:var(--pl-ink);font-weight:500}",
  ".pl-btn{appearance:none;width:44px;height:44px;min-width:44px;min-height:44px;flex-shrink:0;border-radius:50%;border:1px solid var(--pl-control-border,var(--pl-line));background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;transition:background .2s ease,color .2s ease}",
  ".pl-btn:hover{background:var(--pl-ink);color:var(--color-bg)}",
  ".pl-btn:focus-visible{outline:2px solid var(--pl-ink);outline-offset:2px}",
  ".pl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
  "@media (max-width:560px){.pl-bar{display:grid;grid-template-columns:1fr auto auto}.pl-cap{grid-column:1/-1}}",
  "@keyframes pl-in{from{transform:translateY(100%);opacity:0}to{transform:none;opacity:1}}",
  "@media (prefers-reduced-motion:reduce){.pl-cap>*{animation:none}.pl-print{transition:none}}",
].join('\n');

export default function PolaroidLineCarousel({
  slides = DEFAULT_SLIDES,
  height = '100svh',
  cardWidth = 300,
  sag = 46,
  swing = 1,
  autoplay = 4500,
  topOffset = 32,
  string = '#8a7f72',
  background = 'var(--color-sand, #FAF8F5)',
  ink = 'var(--color-anthracite, #2C2826)',
  onChange,
  onOpenPhoto,
  className,
  style,
  ariaLabel = 'Köşk Düğün Salonu Fotoğraf Vitrini',
}: PolaroidLineCarouselProps) {
  const limited = useLimitedDownloads();
  const n = slides.length;
  const srcs = useSlideImages(slides);
  const [active, setActive] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const [size, setSize] = React.useState({ w: 1200, h: 800, cw: cardWidth, inset: 16 });
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const cards = React.useRef([] as (HTMLDivElement | null)[]);
  const sim = React.useRef({ off: 0, vel: 0, target: 0, a: [] as number[], w: [] as number[] });
  const drag = React.useRef(null as null | { x: number; off: number; lx: number; lt: number; v: number; moved: boolean });
  const lastTouch = React.useRef(0);
  const activeRef = React.useRef(0);
  const opts = React.useRef({ sag, swing, topOffset });
  opts.current = { sag, swing, topOffset };

  const spacing = size.cw * 1.08;
  const goTo = React.useCallback(
    (i: number) => {
      sim.current.target = clamp(i, 0, n - 1) * spacing;
    },
    [n, spacing]
  );

  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const cw = Math.round(Math.max(150, Math.min(cardWidth, r.width * 0.42, r.height * 0.42)));
      const firstCard = cards.current[0];
      const inset = firstCard ? parseFloat(window.getComputedStyle(firstCard).left) : 16;
      setSize(old => old.w === r.width && old.h === r.height && old.cw === cw && old.inset === inset
        ? old : { w: r.width, h: r.height, cw, inset });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [cardWidth, n]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let settleTimer: number | undefined;

    function scrollHorizontally(event: WheelEvent) {
      const delta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (!delta || (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY))) return;
      if (event.ctrlKey || event.metaKey || drag.current) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.w : 1;
      const limit = Math.max(0, (n - 1) * spacing);
      const state = sim.current;
      const next = clamp(state.target + delta * unit, 0, limit);
      if (next === state.target) return;
      event.preventDefault();
      state.target = next;
      lastTouch.current = performance.now();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (!drag.current) goTo(nearestAt(state.target, spacing, n));
      }, 140);
    }

    root.addEventListener('wheel', scrollHorizontally, { passive: false });
    return () => {
      window.clearTimeout(settleTimer);
      root.removeEventListener('wheel', scrollHorizontally);
    };
  }, [goTo, n, size.w, spacing]);

  React.useLayoutEffect(() => {
    const index = visit().print;
    if (index && index < n) {
      activeRef.current = index;
      setActive(index);
    }
  }, [n]);

  // keep the target on the active print when the spacing changes
  React.useEffect(() => {
    sim.current.target = activeRef.current * spacing;
    sim.current.off = activeRef.current * spacing;
  }, [spacing]);

  React.useEffect(() => {
    onChange?.(active);
  }, [active, onChange]);

  // the simulation, written straight to the DOM each frame
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    let raf = 0;
    let prev = performance.now();
    const S = sim.current;
    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.033, (now - prev) / 1000);
      prev = now;
      const { w, h, cw, inset } = size;
      const y0 = opts.current.topOffset ?? Math.max(25, Math.min(50, h * 0.08));
      const reduce = motion.matches;
      const d = drag.current;
      let lineVel: number;
      if (d && d.moved) {
        lineVel = d.v * 1000;
      } else {
        const before = S.off;
        [S.off, S.vel] = reduce ? [S.target, 0] : springStep(S.off, S.vel, S.target, dt);
        lineVel = -(S.off - before) / Math.max(dt, 1e-3);
      }
      const o = opts.current;
      const g = reduce ? 0 : o.swing;
      const near = nearestAt(S.off, spacing, n);
      // Start at the page gutter and approach the centred view during the first few steps.
      const centeringRoom = Math.max(0, (w - cw) / 2 - inset);
      const trackOffset = S.off - centeringRoom * clamp(S.off / (centeringRoom + spacing), 0, 1);
      for (let i = 0; i < n; i++) {
        const el = cards.current[i];
        if (!el) continue;
        const left = i * spacing - trackOffset;
        const x = inset + cw / 2 + left;
        if (x < -cw * 1.5 || x > w + cw * 1.5) {
          if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden';
          continue;
        }
        if (el.style.visibility !== 'visible') el.style.visibility = 'visible';
        let a = S.a[i] || 0;
        let av = S.w[i] || 0;
        [a, av] = reduce ? [0, 0] : swingStep(a, av, lineVel, dt, g);
        if (g) a += Math.sin(now / 1300 + i * 1.7) * 0.0009 * g;
        S.a[i] = a;
        S.w[i] = av;
        const y = stringY(x, w, y0, o.sag) - 6;
        el.style.transform = 'translate(' + left.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + a.toFixed(4) + 'rad)';
        const zIndex = String(i === near ? n + 1 : n - Math.abs(i - near));
        if (el.style.zIndex !== zIndex) el.style.zIndex = zIndex;
      }
      if (near !== activeRef.current) {
        activeRef.current = near;
        remember({ print: near });
        setActive(near);
      }
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [size, spacing, n]);

  // autoplay, back to the first print after the last
  React.useEffect(() => {
    if (!autoplay || n < 2) return;
    const t = window.setInterval(() => {
      if (document.hidden || drag.current || performance.now() - lastTouch.current < autoplay) return;
      goTo(activeRef.current >= n - 1 ? 0 : activeRef.current + 1);
    }, autoplay);
    return () => window.clearInterval(t);
  }, [autoplay, n, goTo]);

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.pl-bar,button')) return;
    lastTouch.current = performance.now();
    drag.current = { x: e.clientX, off: sim.current.off, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      setDragging(true);
      rootRef.current?.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.lt);
    d.v = 0.7 * ((e.clientX - d.lx) / dt) + 0.3 * d.v;
    d.lx = e.clientX;
    d.lt = e.timeStamp;
    const max = (n - 1) * spacing;
    let off = d.off - dx;
    if (off < 0) off *= 0.35;
    if (off > max) off = max + (off - max) * 0.35;
    sim.current.off = off;
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    lastTouch.current = performance.now();
    if (!d) return;
    if (d.moved) {
      setDragging(false);
      sim.current.vel = -d.v * 1000;
      goTo(nearestAt(sim.current.off - d.v * 180, spacing, n));
      return;
    }
    const card = (e.target as HTMLElement).closest('[data-i]');
    if (card) goTo(Number(card.getAttribute('data-i')));
  };
  const step = (dir: number) => {
    lastTouch.current = performance.now();
    goTo(clamp(activeRef.current + dir, 0, n - 1));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else return;
    e.preventDefault();
  };

  const s = slides[active] || {};
  const ropeY = topOffset ?? Math.max(25, Math.min(50, size.h * 0.08));
  const ropePath = `M0 ${ropeY} Q${size.w / 2} ${ropeY + 2 * sag} ${size.w} ${ropeY}`;

  return (
    <div
      ref={rootRef}
      className={['pl-root', className].filter(Boolean).join(' ')}
      style={{
        height,
        ['--pl-bg' as string]: background,
        ['--pl-ink' as string]: ink,
        ['--pl-muted' as string]: 'color-mix(in srgb, var(--pl-ink) 55%, transparent)',
        ['--pl-line' as string]: 'color-mix(in srgb, var(--pl-ink) 18%, transparent)',
        ['--pl-cw' as string]: `clamp(150px, 42vw, ${size.cw}px)`,
        ...style,
      }}
      data-drag={dragging ? '1' : '0'}
      role="region"
      aria-roledescription="fotoğraf vitrini"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKey}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <style dangerouslySetInnerHTML={{ __html: PL_CSS }} />
      <svg className="pl-string" aria-hidden="true">
        <path d={ropePath} fill="none" stroke={string} strokeWidth="1.5" />
      </svg>
      {slides.map((sl, i) => (
        <div key={i} className="pl-card" data-i={i} data-on={i === active ? '1' : '0'} ref={(el) => void (cards.current[i] = el)}
          style={{ transform: `translate(${i * 108}%, ${ropeY + sag / 2 - 6}px)` }} aria-hidden={i === active ? undefined : true}>
          <div className="pl-print">
            <div className="pl-shot">
              {srcs[i] && (!limited || Math.abs(i - active) <= Math.ceil(size.w / (2 * spacing))) ? (
                srcs[i].startsWith('data:') ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={srcs[i]}
                    alt={sl.alt || sl.title || ''}
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: sl.objectPosition || 'center' }}
                  />
                ) : (
                  <LoadingImage
                    src={srcs[i]}
                    retryMode={i === active ? 'button' : 'auto'}
                    alt={sl.alt || sl.title || ''}
                    fill
                    sizes={`(max-width: 420px) 150px, (max-width: 560px) 215px, ${Math.max(130, cardWidth - 20)}px`}
                    priority={i === 0}
                    loading={i === 0 || Math.abs(i - active) <= 1 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? 'high' : 'low'}
                    placeholder={sl.blurDataURL ? 'blur' : 'empty'}
                    blurDataURL={sl.blurDataURL}
                    draggable={false}
                    className="pl-img"
                    style={{ objectPosition: sl.objectPosition || 'center' }}
                  />
                )
              ) : null}
              {onOpenPhoto && sl.image && i === active && (
                <button type="button" className="pl-open" aria-label={`${sl.title || 'Fotoğraf'} — tam ekran aç`}
                  aria-haspopup="dialog" onClick={(event) => onOpenPhoto(i, event.currentTarget)}>
                  <Maximize2 size={15} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="pl-note">{sl.title || ''}</div>
          </div>
          <div className="pl-peg" />
        </div>
      ))}
      <div className="pl-bar">
        <div className="pl-cap" key={active} aria-hidden="true">
          {s.title ? <span className="pl-title">{s.title}</span> : null}
          {s.caption ? <span className="pl-sub">{s.caption}</span> : null}
        </div>
        <span className="pl-count" aria-hidden="true">
          <b>{pad2(active + 1)}</b> / {pad2(n)}
        </span>
        <button type="button" className="pl-btn" aria-label="Önceki Fotoğraf" onClick={() => step(-1)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <button type="button" className="pl-btn" aria-label="Sonraki Fotoğraf" onClick={() => step(1)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m6 3 5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>
      <div className="pl-sr" aria-live="polite">
        {'Fotoğraf ' + (active + 1) + ' / ' + n + (s.title ? ': ' + s.title : '')}
      </div>
    </div>
  );
}
