'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './salon.module.css';

export default function SalonLayoutMotion({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = page.current;
    const section = root?.querySelector('#mimari');
    const groups = section?.querySelector<HTMLElement>('[data-venue-groups]');
    if (!root || !section || !groups || !('ResizeObserver' in window) || !section.animate) return;

    const cards = Array.from(groups.querySelectorAll('details'));
    let cardWidth = -1;

    function equalizeRows() {
      if (!groups) return;
      cardWidth = cards[0]?.offsetWidth ?? 0;
      const measure = document.createElement('div');
      measure.className = styles.venueMeasure;
      measure.setAttribute('aria-hidden', 'true');
      const copies = cards.map((card) => {
        const copy = document.createElement('div');
        copy.className = card.className;
        copy.style.width = getComputedStyle(card).width;
        const list = card.querySelector('dl');
        if (list) copy.append(list.cloneNode(true));
        measure.append(copy);
        return copy;
      });

      groups.append(measure);
      const heights = [0, 0];
      for (const copy of copies) {
        copy.querySelectorAll('dl > div').forEach((row, index) => {
          heights[index] = Math.max(heights[index], Math.ceil(row.getBoundingClientRect().height));
        });
      }
      measure.remove();
      groups.style.setProperty('--venue-feature-first', `${heights[0]}px`);
      groups.style.setProperty('--venue-feature-second', `${heights[1]}px`);
    }

    equalizeRows();
    let disposed = false;
    void document.fonts?.ready.then(() => {
      if (!disposed) equalizeRows();
    });

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-salon-motion]'));
    const footer = document.querySelector<HTMLElement>('body > footer');
    if (footer) targets.push(footer);

    const read = (element: HTMLElement) => {
      const bounds = element.getBoundingClientRect();
      return { top: bounds.top + window.scrollY, height: bounds.height };
    };

    let previous = targets.map(read);
    let width = root.clientWidth;
    let lastToggle = -Infinity;
    let duration = 430;
    const animations = new Map<HTMLElement, Animation>();

    const onToggle = (event: Event) => {
      if (event.target instanceof HTMLDetailsElement) lastToggle = performance.now();
    };

    const observer = new ResizeObserver(() => {
      if (cardWidth !== (cards[0]?.offsetWidth ?? 0)) equalizeRows();
      const canAnimate = motion.matches && width === root.clientWidth && performance.now() - lastToggle < 1100;
      const inFlight = animations.size ? targets.map(read) : previous;

      animations.forEach((animation) => animation.cancel());
      animations.clear();

      const next = targets.map(read);
      const timing = { duration, easing: 'cubic-bezier(.22, .72, .25, 1)' };

      if (canAnimate) {
        const wasAnimating = inFlight !== previous;
        targets.forEach((element, index) => {
          const from = previous[index];
          const to = next[index];
          // Rebase any unfinished movement on the new layout when the user toggles again.
          const offset = from.top - to.top + (wasAnimating ? inFlight[index].top - to.top : 0);
          const scale = element.dataset.salonMotion === 'surface' && to.height
            ? (wasAnimating ? from.height * inFlight[index].height / to.height : from.height) / to.height
            : 1;
          if (Math.abs(offset) < .5 && Math.abs(scale - 1) < .002) return;
          const animation = element.animate(
            [{ transform: `translateY(${offset}px) scaleY(${scale})` }, { transform: 'none' }],
            timing,
          );
          animations.set(element, animation);
          animation.onfinish = () => animations.delete(element);
        });
      }

      width = root.clientWidth;
      previous = next;
    });

    // Click fires before the browser toggles the native disclosure and updates layout.
    const onSummaryClick = (event: MouseEvent) => {
      if (!motion.matches || !(event.target instanceof Element)) return;
      const details = event.target.closest('summary')?.parentElement;
      if (!(details instanceof HTMLDetailsElement)) return;
      if (!animations.size) previous = targets.map(read);
      width = root.clientWidth;
      duration = details.open ? Number(getComputedStyle(details).getPropertyValue('--disclosure-ms')) || 430 : 430;
      lastToggle = performance.now();
    };

    section.addEventListener('click', onSummaryClick);
    section.addEventListener('toggle', onToggle, true);
    observer.observe(section);
    if (cards[0]) observer.observe(cards[0]);
    return () => {
      disposed = true;
      observer.disconnect();
      section.removeEventListener('click', onSummaryClick);
      section.removeEventListener('toggle', onToggle, true);
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return <div ref={page} className={styles.salonPage}>{children}</div>;
}
