'use client';
import dynamic from 'next/dynamic';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import WhatsAppIcon from './WhatsAppIcon';
import VaporShell, { type VaporPhase } from './VaporMist';
import styles from './FloatingContactBar.module.css';

const SpringOffer = dynamic(() => import("./SpringOffer"), { ssr: false });

export default function FloatingContactBar() {
  const pathname = usePathname();
  const isContact = pathname === '/iletisim';
  const [footerVisible, setFooterVisible] = useState(false);
  const [vaporPhase, setVaporPhase] = useState<VaporPhase>('idle');
  const prevFooter = useRef(false);

  useEffect(() => {
    const footer = document.querySelector('body > footer');
    if (!footer || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      setFooterVisible(entry.isIntersecting);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wasVisible = prevFooter.current;
    prevFooter.current = footerVisible;
    if (footerVisible && !wasVisible) {
      setVaporPhase('vaporized');
      return;
    }
    if (!footerVisible && wasVisible) {
      setVaporPhase('coalescing');
      const timer = window.setTimeout(() => setVaporPhase('idle'), 780);
      return () => window.clearTimeout(timer);
    }
  }, [footerVisible]);

  const [heroVisible, setHeroVisible] = useState(pathname === '/');

  useEffect(() => {
    const hero = document.querySelector('section[aria-labelledby="home-title"]');
    if (!hero || !('IntersectionObserver' in window)) {
      setHeroVisible(false);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname]);

  const whatsappUrl =
    'https://wa.me/905382969079?text=Merhaba,%20K%C3%B6%C5%9Fk%20D%C3%BC%C4%9F%C3%BCn%20Salonu%20hakk%C4%B1nda%20bilgi%20ve%20tarih%20m%C3%BCsaitli%C4%9Fi%20%C3%B6%C4%9Frenmek%20istiyorum.';

  return (
    <>
    <SpringOffer key={pathname} vaporPhase={vaporPhase} />
    <aside
      className={`${styles.floatingDock} ${heroVisible ? styles.hideOnHero : ''} ${isContact ? styles.hideOnContact : ''}`}
      aria-label="Hızlı İletişim Kanalları"
    >
      <VaporShell phase={vaporPhase} shape="round">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.actionButton}`}
          aria-label="WhatsApp üzerinden yazın (Hızlı Yanıt)"
          aria-hidden={vaporPhase === 'vaporized'}
          tabIndex={vaporPhase === 'vaporized' ? -1 : 0}
          id="floating-whatsapp-btn"
        >
          <WhatsAppIcon size={26} />
          <span className={styles.tooltip}>WhatsApp ile Yazın</span>
        </a>
      </VaporShell>
    </aside>
    </>
  );
}
