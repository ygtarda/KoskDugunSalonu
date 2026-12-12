'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './FaqAccordion.module.css';

export default function FaqLayoutMotion({ children }: { children: ReactNode }) {
  const surface = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = list.current;
    if (!element || !element.animate || !('ResizeObserver' in window)) return;

    const backdrop = surface.current;
    if (!backdrop) return;
    const rows = Array.from(element.querySelectorAll<HTMLElement>(':scope > details'));
    const main = element.closest('main');
    const footer = main?.parentElement?.querySelector<HTMLElement>(':scope > footer');
    const moving = [...rows];

    // Following sections and the footer shift with the same layout change.
    for (let branch: HTMLElement | null = element; main && branch && branch !== main; branch = branch.parentElement) {
      for (let sibling = branch.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
        if (sibling instanceof HTMLElement && sibling.matches('section, div, article, aside, p, a')) {
          moving.push(sibling);
        }
      }
    }
    if (footer) moving.push(footer);

    const top = (row: HTMLElement) => row.getBoundingClientRect().top + window.scrollY;
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const computed = getComputedStyle(element);
    const timing = {
      duration: Number(computed.getPropertyValue('--faq-motion-ms')),
      easing: computed.getPropertyValue('--disclosure-ease').trim(),
    };
    const running = new Map<HTMLElement, Animation>();
    let pending: { origins: number[]; height: number; time: number } | undefined;

    function capture(event: MouseEvent) {
      if (!preference.matches || !(event.target instanceof Element)) return;
      if (!event.target.closest('summary')) return;
      pending = { origins: moving.map(top), height: backdrop.getBoundingClientRect().height, time: performance.now() };
    }

    const observer = new ResizeObserver(() => {
      const snapshot = pending;
      pending = undefined;
      if (!snapshot || !preference.matches || performance.now() - snapshot.time > 650) return;

      running.forEach((effect) => effect.cancel());
      running.clear();

      // Keep the rounded lower edge in sync with the following content.
      const height = backdrop.getBoundingClientRect().height;
      if (height && Math.abs(snapshot.height - height) >= .5) {
        const effect = backdrop.animate(
          [{ transform: `scaleY(${snapshot.height / height})` }, { transform: 'none' }],
          timing,
        );
        running.set(backdrop, effect);
        effect.onfinish = () => running.delete(backdrop);
      }

      const destinations = moving.map(top);
      moving.forEach((row, index) => {
        const offset = snapshot.origins[index] - destinations[index];
        if (Math.abs(offset) < .5) return;

        const effect = row.animate(
          [{ transform: `translateY(${offset}px)` }, { transform: 'none' }],
          timing,
        );
        running.set(row, effect);
        effect.onfinish = () => running.delete(row);
      });
    });

    element.addEventListener('click', capture);
    rows.forEach((row) => observer.observe(row));
    return () => {
      element.removeEventListener('click', capture);
      observer.disconnect();
      running.forEach((effect) => effect.cancel());
    };
  }, []);

  return (
    <div ref={list} className={styles.accordionContainer}>
      {children}
      <div ref={surface} className={styles.surface} aria-hidden="true" />
    </div>
  );
}
