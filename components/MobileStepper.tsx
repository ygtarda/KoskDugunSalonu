'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type TouchEvent } from 'react';
import styles from './MobileStepper.module.css';

// Three slots on either side keep the edges filled at the widest mobile breakpoint.
const offsets = [-3, -2, -1, 0, 1, 2, 3];

export default function MobileStepper({ labels, active, onSelect, label }: {
  labels: string[];
  active: number;
  onSelect: (index: number, direction: -1 | 1) => void;
  label: string;
}) {
  const [rail, setRail] = useState({ position: active, selection: active, revision: 0 });
  const [sizes, setSizes] = useState<{ widths: number[]; gap: number } | null>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const activeButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const lastSwipe = useRef(-Infinity);
  const count = labels.length;

  // A history or hash change recenters immediately. Only user navigation advances the rail.
  if (active !== rail.selection) {
    setRail({ position: active, selection: active, revision: rail.revision + 1 });
  }

  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    activeButton.current?.focus({ preventScroll: true });
  }, [rail.position]);

  useLayoutEffect(() => {
    const element = ruler.current;
    if (!element) return;

    function measure() {
      if (!element) return;
      const widths = Array.from(element.children, (item) => item.getBoundingClientRect().width);
      if (widths.some((width) => width === 0)) return;
      const gap = parseFloat(getComputedStyle(element).columnGap);
      setSizes((previous) => (
        previous?.gap === gap && previous.widths.length === widths.length
          && widths.every((width, index) => width === previous.widths[index])
          ? previous
          : { widths, gap }
      ));
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    Array.from(element.children).forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [count]);

  function optionAt(position: number) {
    return ((position % count) + count) % count;
  }

  function moveBy(offset: number) {
    const position = rail.position + offset;
    const selection = optionAt(position);
    if (selection === active) return;
    setRail({ ...rail, position, selection });
    onSelect(selection, offset < 0 ? -1 : 1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (count < 2) return;
    event.preventDefault();
    moveFocus.current = true;
    moveBy(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function handleTouchEnd(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const horizontal = end.clientX - start.x;
    const vertical = end.clientY - start.y;
    if (Math.abs(horizontal) >= 40 && Math.abs(horizontal) > Math.abs(vertical)) {
      lastSwipe.current = performance.now();
      moveBy(horizontal < 0 ? 1 : -1);
    }
  }

  if (!count) return null;

  const slots = (count > 1 ? offsets : [0]).map((offset) => {
    const position = rail.position + offset;
    return { offset, position, index: optionAt(position) };
  });
  let edge = sizes ? -sizes.widths[active] / 2 : 0;
  if (sizes) {
    for (const { index } of slots.filter(({ offset }) => offset < 0)) {
      edge -= sizes.widths[index] + sizes.gap;
    }
  }

  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button className={styles.arrow} type="button" aria-label={`Önceki: ${label}`}
        disabled={count < 2} onClick={() => moveBy(-1)}>
        <ChevronLeft size={19} aria-hidden="true" />
      </button>
      <div className={styles.viewport}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchCancel={() => { touchStart.current = null; }}
        onTouchEnd={handleTouchEnd}
      >
        <div ref={ruler} className={styles.ruler} aria-hidden="true">
          {labels.map((text, index) => <span key={index} className={styles.option}>{text}</span>)}
        </div>
        <div key={rail.revision} className={styles.track} data-measured={Boolean(sizes)}>
          {slots.map(({ offset, position, index }) => {
            // Keys follow logical positions so wrapping moves the same rendered label into view.
            const text = labels[index];
            const x = edge;
            if (sizes) edge += sizes.widths[index] + sizes.gap;
            return (
              <div key={position} className={styles.slot} data-current={offset === 0}
                style={{ '--x': `${x}px` } as CSSProperties}>
                <button
                  ref={offset === 0 ? activeButton : undefined}
                  className={styles.option}
                  type="button"
                  aria-pressed={offset === 0 ? true : undefined}
                  aria-hidden={offset !== 0}
                  tabIndex={offset === 0 ? 0 : -1}
                  onKeyDown={handleKeyDown}
                  onMouseDown={(event) => { if (offset !== 0) event.preventDefault(); }}
                  onClick={() => { if (offset !== 0 && performance.now() - lastSwipe.current > 350) moveBy(offset); }}
                >
                  {text}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <button className={styles.arrow} type="button" aria-label={`Sonraki: ${label}`}
        disabled={count < 2} onClick={() => moveBy(1)}>
        <ChevronRight size={19} aria-hidden="true" />
      </button>
      <span className={styles.status} aria-live="polite">{labels[active]}</span>
    </div>
  );
}
