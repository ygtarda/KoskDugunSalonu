'use client';

import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import styles from './hizmetler.module.css';

interface Option {
  id: string;
  label: string;
  content: ReactNode;
}

export default function ServiceSelector({ options }: { options: Option[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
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

  function select(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (id === active) return;
    window.history.pushState(null, '', `#${id}`);
    setActive(id);
  }

  return (
    <>
      <nav className={styles.selector} aria-label="Davet türü">
        {options.map(({ id, label }, index) => (
          <a key={id} href={`#${id}`} aria-current={(active === id || (active === null && index === 0)) ? 'true' : undefined}
            onClick={(event) => select(event, id)}>
            {label}
          </a>
        ))}
      </nav>
      {options.map(({ id, content }) => (
        <article key={id} id={id} className={styles.panel} hidden={active !== null && active !== id}>
          {content}
        </article>
      ))}
    </>
  );
}
