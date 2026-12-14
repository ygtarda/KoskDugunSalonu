'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

type Visit = { y?: number; tour?: number; print?: number; grid?: number; serviceDetails?: string };

export function visit(): Visit {
  return history.state?.koskVisit ?? {};
}

export function remember(update: Visit) {
  try {
    history.replaceState({ ...history.state, koskVisit: { ...visit(), ...update } }, '');
  } catch {
    // Navigation still works if the browser restricts history writes.
  }
}

// Leave hash navigation and ordinary links to Next. Restore only a history traversal.
export default function VisitMemory() {
  const path = usePathname();
  const target = useRef<{ path: string; y: number }>();

  useLayoutEffect(() => {
    function save(event: MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || link.target === '_blank' || link.origin !== location.origin || link.pathname === location.pathname) return;
      target.current = undefined;
      const lockedTop = document.body.style.position === 'fixed' ? parseFloat(document.body.style.top) : NaN;
      remember({ y: Number.isFinite(lockedTop) ? -lockedTop : window.scrollY });
    }
    function restore(event: PopStateEvent) {
      const y = event.state?.koskVisit?.y;
      target.current = Number.isFinite(y) ? { path: location.pathname, y } : undefined;
    }
    document.addEventListener('click', save, true);
    window.addEventListener('popstate', restore);
    return () => {
      document.removeEventListener('click', save, true);
      window.removeEventListener('popstate', restore);
    };
  }, []);

  useLayoutEffect(() => {
    const destination = target.current;
    if (!destination || destination.path !== path) return;
    target.current = undefined;
    const events = new AbortController();
    const observer = new ResizeObserver(position);
    function position() {
      if (!destination || events.signal.aborted) return;
      window.scrollTo({ top: destination.y, behavior: 'instant' });
    }
    function stop() {
      observer.disconnect();
      events.abort();
    }
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, stop, { passive: true, signal: events.signal });
    }
    observer.observe(document.body);
    const frame = requestAnimationFrame(position);
    const timeout = window.setTimeout(stop, 1800);
    return () => { stop(); cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [path]);

  return null;
}
