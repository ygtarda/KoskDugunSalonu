'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { TimelineProps } from './ui/timeline';

function TimelinePlaceholder() {
  return (
    <div className="grid h-screen place-items-center bg-[var(--color-surface-subtle)] text-[var(--color-text-secondary)]" role="status">
      Köşk Düğün Salonu zaman tüneli yükleniyor…
    </div>
  );
}

const Timeline = dynamic(() => import('./ui/timeline'), {
  ssr: false,
  loading: TimelinePlaceholder,
});

export default function DeferredTimeline(props: TimelineProps) {
  const placeholder = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = placeholder.current;
    if (!element || !('IntersectionObserver' in window)) {
      setReady(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setReady(true);
    }, { rootMargin: '700px 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (ready) return <Timeline {...props} />;
  return <div ref={placeholder}><TimelinePlaceholder /></div>;
}
