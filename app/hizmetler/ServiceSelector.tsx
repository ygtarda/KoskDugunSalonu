'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import MobileStepper from '@/components/MobileStepper';
import styles from './hizmetler.module.css';

interface Option {
  id: string;
  label: string;
  content: ReactNode;
}

export default function ServiceSelector({ options }: { options: Option[] }) {
  const selector = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useLayoutEffect(() => {
    const syncSelection = () => {
      const id = window.location.hash.slice(1);
      setActive(options.some((option) => option.id === id) ? id : options[0].id);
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
    // The selected photo is requested immediately, even below a long mobile introduction.
    const photo = active ? document.getElementById(active)?.querySelector('img') : undefined;
    if (photo) photo.loading = 'eager';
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

  function select(id: string) {
    if (id === (active ?? options[0]?.id)) return;
    window.history.pushState(null, '', `#${id}`);
    setActive(id);
  }

  return (
    <>
      <nav ref={selector} className={styles.selector} aria-label="Davet türü">
        {options.map(({ id, label }, index) => (
          <a key={id} href={`#${id}`} aria-current={(active === id || (active === null && index === 0)) ? 'true' : undefined}
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              select(id);
            }}>{label}</a>
        ))}
      </nav>
      <div className={styles.mobileSelector}>
        <MobileStepper label="Davet türü" labels={options.map(({ label }) => label)}
          active={Math.max(0, options.findIndex(({ id }) => id === active))}
          onSelect={(index) => select(options[index].id)} />
      </div>
      {options.map(({ id, content }) => (
        <article key={id} id={id} className={styles.panel} hidden={(active ?? options[0]?.id) !== id}>
          {content}
        </article>
      ))}
    </>
  );
}
