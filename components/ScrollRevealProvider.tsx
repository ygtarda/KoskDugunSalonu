'use client';

import { useEffect } from 'react';

const footerBlocks = '.hwf-top,.hwf-rule';
const fadeTargets = `${footerBlocks},summary,[data-reveal-fade]`;
const targets = [
  'h1,h2,h3,h4,h5,h6,p,dt,dd,summary,figcaption,blockquote,li,label,legend,address,a',
  footerBlocks, '[data-reveal-text]',
].join(',');
// Keep existing hero, disclosure, and live feedback animations independent.
const excluded = '[data-moving], [data-salon-motion], .pl-root, #concierge-booking-form, section[aria-labelledby="home-title"],[aria-hidden="true"],[role="alert"],[role="status"],dialog,[data-no-reveal]';

export default function ScrollRevealProvider() {
  useEffect(() => {
    const main = document.querySelector('main');
    const footer = document.querySelector('body > footer');
    if (!main || !window.IntersectionObserver || !Element.prototype.animate) return;

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const seen = new WeakSet<Element>();
    const active = new Map<Element, Animation>();

    const offscreen = new WeakSet<Element>();

    function reveal(node: Element, delay: number) {
      if (node.matches(':focus-within')) return;
      if (node.closest('[data-card-caption]') && window.matchMedia('(min-width: 1025px) and (min-height: 560px)').matches) return;
      // Layout animations own the position of disclosures and the footer.
      const fadeOnly = node.matches(fadeTargets);
      // Server-rendered text may already be readable before hydration.
      const start = offscreen.has(node)
        ? { opacity: 0, transform: 'translateY(12px)' }
        : { opacity: .55, transform: 'translateY(5px)' };
      const animation = node.animate(
        fadeOnly ? [{ opacity: .65 }, {}] : [start, {}],
        { duration: fadeOnly ? 280 : 520, delay: fadeOnly ? 0 : delay, easing: 'cubic-bezier(.22,.76,.24,1)', fill: 'backwards' },
      );
      active.set(node, animation);
      animation.onfinish = animation.oncancel = () => active.delete(node);
    }

    // Stagger only the visible batch. Fast scrolling never queues a long sequence.
    const observer = new IntersectionObserver(entries => {
      const copy: IntersectionObserverEntry[] = [];
      for (const entry of entries) {
        if (!entry.isIntersecting || !entry.boundingClientRect.height) {
          offscreen.add(entry.target);
          continue;
        }
        const { target } = entry;
        observer.unobserve(target);
        seen.add(target);
        if (!motion.matches) continue;
        if (target.matches(fadeTargets)) reveal(target, 0);
        else copy.push(entry);
      }

      copy.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      const interval = Math.min(65, 420 / Math.max(1, copy.length - 1));
      copy.forEach(({ target }, index) => reveal(target, Math.round(index * interval)));
    });

    function register(node: Element) {
      if (seen.has(node) || node.closest(excluded)) return;
      // Reveal the footer in two blocks, never its individual controls.
      if (footer?.contains(node) && !node.matches(footerBlocks)) return;
      // Never move a sticky list item, an image link or a parent of another text block.
      if (node.matches('li,a,blockquote,address,label') && node.querySelector('h1,h2,h3,h4,h5,h6,p,ul,ol,details,img,input,select,textarea')) return;
      if (node.matches('a') && node.parentElement?.closest('li,p,dt,dd,h1,h2,h3,h4,h5,h6,figcaption,summary')) return;
      if (node.closest('details') && !node.matches('summary')) return;
      if (node.textContent?.trim()) observer.observe(node);
    }

    function scan(root: Element) {
      if (root.matches(targets)) register(root);
      root.querySelectorAll(targets).forEach(register);
    }

    // The layout persists across routes. Observe streamed sections and new pages too.
    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => {
          if (!(node instanceof Element)) return;
          observer.unobserve(node);
          node.querySelectorAll(targets).forEach(child => observer.unobserve(child));
        });
        record.addedNodes.forEach(node => {
          if (node instanceof Element && node.isConnected) scan(node);
        });
      }
    });

    function stop() {
      changes.disconnect();
      observer.disconnect();
      active.forEach(animation => animation.cancel());
      active.clear();
    }

    function sync() {
      stop();
      if (!motion.matches) return;
      for (const root of [main, footer]) {
        if (!root) continue;
        scan(root);
        changes.observe(root, { childList: true, subtree: true });
      }
    }

    function showFocused(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      active.forEach((animation, node) => {
        if (node.contains(target) || target.contains(node)) animation.cancel();
      });
    }

    sync();
    motion.addEventListener('change', sync);
    document.addEventListener('focusin', showFocused);
    return () => {
      stop();
      motion.removeEventListener('change', sync);
      document.removeEventListener('focusin', showFocused);
    };
  }, []);

  return null;
}
