'use client';

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import type { StaticImageData } from 'next/image';
import { remember, visit } from '@/components/VisitMemory';
import MobileStepper from '@/components/MobileStepper';
import SlidingPhotos, { SlidingCopy, type Frame } from '@/components/SlidingPhotos';
import styles from './hizmetler.module.css';

interface Option {
  id: string;
  label: string;
  image: StaticImageData;
  alt: string;
  content: ReactNode;
}

export default function ServiceSelector({ options }: { options: Option[] }) {
  const selector = useRef<HTMLElement>(null);
  const layoutAnimations = useRef<Animation[]>([]);
  const [selection, setSelection] = useState<{ index: number; direction: -1 | 0 | 1 } | null>(null);
  const [frame, setFrame] = useState<Frame>({ current: 0, outgoing: null });
  const active = selection?.index ?? 0;

  useLayoutEffect(() => {
    const animations = layoutAnimations.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function cancelAnimations() {
      animations.splice(0).forEach((animation) => animation.cancel());
    }
    preference.addEventListener('change', cancelAnimations);
    return () => {
      preference.removeEventListener('change', cancelAnimations);
      cancelAnimations();
    };
  }, [active]);

  useLayoutEffect(() => {
    const syncSelection = () => {
      const id = window.location.hash.slice(1);
      const index = Math.max(0, options.findIndex((option) => option.id === id));
      setSelection((previous) => {
        if (!previous) return { index, direction: 0 };
        if (index === previous.index) return previous;
        return { index, direction: index > previous.index ? 1 : -1 };
      });
    };

    syncSelection();
    window.addEventListener('popstate', syncSelection);
    window.addEventListener('hashchange', syncSelection);
    return () => {
      window.removeEventListener('popstate', syncSelection);
      window.removeEventListener('hashchange', syncSelection);
    };
  }, [options]);

  useEffect(() => {
    const nav = selector.current;
    const selected = nav?.querySelector('[aria-current="true"]');
    if (!nav || !selected || nav.scrollWidth <= nav.clientWidth) return;
    const bounds = nav.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    const offset = item.left < bounds.left
      ? item.left - bounds.left - 4
      : Math.max(0, item.right - bounds.right + 4);
    nav.scrollLeft += offset;
  }, [active]);

  function select(index: number, stepDirection?: -1 | 1) {
    if (index === active) return;
    window.history.pushState(null, '', `#${options[index].id}`);
    setSelection({ index, direction: stepDirection ?? (index > active ? 1 : -1) });
  }

  useLayoutEffect(() => {
    const id = options[active].id;
    const details = document.getElementById(id)?.querySelector('details');
    if (!details) return;
    if (visit().serviceDetails === id) details.open = true;
    const save = () => remember({ serviceDetails: details.open ? id : undefined });
    details.addEventListener('toggle', save);
    return () => details.removeEventListener('toggle', save);
  }, [active, options]);

  function toggleDetails(event: MouseEvent<HTMLDivElement>) {
    const panel = event.currentTarget;
    if (event.defaultPrevented || !(event.target instanceof Element) || !panel.animate
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const details = event.target.closest('summary')?.parentElement;
    if (!(details instanceof HTMLDetailsElement) || !details.classList.contains(styles.details)) return;

    const surface = panel.querySelector<HTMLElement>(`.${styles.panelSurface}`);
    const targets = [surface, details.closest('article'), panel.querySelector(`.${styles.photo}`),
      panel.parentElement?.querySelector(`.${styles.more}`), document.querySelector('body > footer')];
    const origins = targets.map((element) => element?.getBoundingClientRect());
    const computed = getComputedStyle(details);
    const timing = {
      duration: Number(computed.getPropertyValue('--details-ms')),
      easing: computed.getPropertyValue('--disclosure-ease').trim(),
    };

    event.preventDefault();
    layoutAnimations.current.splice(0).forEach((animation) => animation.cancel());
    details.open = !details.open;

    // Measure after the native layout changes, then animate from the current visual positions.
    const destinations = targets.map((element) => element?.getBoundingClientRect());
    targets.forEach((element, index) => {
      const from = origins[index];
      const to = destinations[index];
      if (!element || !from || !to || !to.height) return;
      const y = from.top - to.top;
      const scale = element === surface ? from.height / to.height : 1;
      if (Math.abs(y) < .5 && Math.abs(scale - 1) < .002) return;
      layoutAnimations.current.push(element.animate([
        { transform: `translateY(${y}px) scaleY(${scale})` }, { transform: 'none' },
      ], timing));
    });
  }

  return (
    <>
      <nav ref={selector} className={styles.selector} aria-label="Davet türü">
        {options.map(({ id, label }, index) => (
          <a key={id} href={`#${id}`} aria-current={active === index ? 'true' : undefined}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              select(index);
            }}>{label}</a>
        ))}
      </nav>
      <div className={styles.mobileSelector}>
        <MobileStepper label="Davet türü" labels={options.map(({ label }) => label)}
          active={active} onSelect={select} />
      </div>
      <div className={styles.panel} onClick={toggleDetails}>
        <div className={styles.panelSurface} aria-hidden="true" />
        <SlidingPhotos photos={options} active={active} direction={selection?.direction ?? 0}
          className={styles.photo}
          sizes="(max-width: 760px) calc(100vw - 3rem), (max-width: 1200px) 45vw, 565px"
          priority warmOnIdle onFrame={setFrame} />
        <SlidingCopy frame={frame} className={styles.copyTrack}>
          {options.map(({ id, content }) => (
            <article key={id} id={id} className={styles.copy}>
              {content}
            </article>
          ))}
        </SlidingCopy>
      </div>
    </>
  );
}
