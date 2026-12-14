'use client';

import { useRouter } from 'next/navigation';
import { getImageProps } from 'next/image';
import { useEffect, useRef, type ReactNode } from 'react';
import { eventHeroSizes } from '@/lib/hero-sizes';
import { limitDownloads } from './connection';

const warmed = new Set<string>();

export default function EventIntent({ href, src, className, children, inline }: {
  href: string; src: string; className?: string; inline?: boolean; children: ReactNode;
}) {
  const router = useRouter();
  const timer = useRef<number>();
  function cancel() { window.clearTimeout(timer.current); }
  useEffect(() => cancel, []);

  function prepare() {
    cancel();
    if (limitDownloads() || document.hidden || warmed.has(href)) return;
    warmed.add(href);
    router.prefetch(href);
    const { props } = getImageProps({ src, alt: '', fill: true, sizes: eventHeroSizes });
    const image = new Image();
    image.fetchPriority = 'low';
    image.sizes = eventHeroSizes;
    image.srcset = props.srcSet ?? '';
    image.onerror = () => warmed.delete(href);
    image.src = props.src;
  }

  const Container = inline ? 'span' : 'div';
  return (
    <Container className={className}
      onPointerEnter={e => {
        if (e.pointerType === 'mouse') timer.current = window.setTimeout(prepare, 160);
      }}
      onPointerLeave={cancel} onPointerDown={e => {
        if (e.pointerType === 'touch' && (e.target as Element).closest('a')?.getAttribute('href') === href) prepare();
      }}
      onFocus={e => { if (e.target.matches(':focus-visible')) prepare(); }}>
      {children}
    </Container>
  );
}
