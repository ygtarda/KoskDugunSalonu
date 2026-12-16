'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { limitDownloads } from './connection';
import LoadingImage from './LoadingImage';
import logo from '@/public/kosk_logo.jpg';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import { venueAddress } from '@/lib/venue-details';
import styles from './Header.module.css';

const links = [
  { href: '/', label: 'Ana sayfa' },
  { href: '/salon', label: 'Salon' },
  { href: '/hizmetler', label: 'Hizmetler' },
  { href: '/galeri', label: 'Galeri' },
  { href: '/sss', label: 'SSS' },
];

export default function Header() {
  const pathname = usePathname();
  const currentPath = pathname.replace(/\/+$/, '') || '/';
  const drawer = useRef<HTMLDialogElement>(null);
  const drawerTitle = useRef<HTMLHeadingElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  function closeMenu() {
    const dialog = drawer.current;
    if (!dialog?.open) return;

    // Reverse the opening slide from its current position, even mid-animation.
    const slide = dialog.getAnimations().find(animation => animation instanceof CSSAnimation);
    if (!slide) {
      dialog.close();
      return;
    }
    if (slide.playbackRate < 0) return;
    slide.updatePlaybackRate(-1.35);
    slide.play();
    const finish = () => dialog.close();
    slide.finished.then(finish, finish);
  }

  useEffect(() => {
    closeMenu();
  }, [pathname]);

  useEffect(() => {
    setHidden(false);
    if (menuOpen) return;

    let isHidden = false;
    let turningPoint = Math.max(0, window.scrollY);

    function updateVisibility() {
      const position = Math.max(0, window.scrollY);
      if (position <= 72) {
        turningPoint = position;
        if (!isHidden) return;
        isHidden = false;
      } else if (isHidden) {
        turningPoint = Math.max(turningPoint, position);
        if (turningPoint - position < 72) return;
        isHidden = false;
      } else {
        turningPoint = Math.min(turningPoint, position);
        if (position - turningPoint < 24) return;
        isHidden = true;
      }

      turningPoint = position;
      setHidden(isHidden);
    }

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, [pathname, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = previousOverflow; };
  }, [menuOpen]);

  const router = useRouter();
  function prepare(href: string) {
    if (!document.hidden && !limitDownloads() && currentPath !== href) router.prefetch(href);
  }

  const navigationLinks = links.map(({ href, label }) => (
    <Link key={href} prefetch={false}
      onMouseEnter={() => prepare(href)} onFocus={() => prepare(href)} href={href} aria-current={currentPath === href ? 'page' : undefined}
      onClick={closeMenu}>
      <span className={styles.navLabel}>{label}</span>
    </Link>
  ));

  function openMenu() {
    const dialog = drawer.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    drawerTitle.current?.focus({ preventScroll: true });
    setMenuOpen(true);
  }

  return (
    <>
      <header className={`${styles.header} ${hidden && !menuOpen ? styles.hidden : ''}`}>
        <div className={`container ${styles.inner}`}>
          <Link href="/" className={styles.brand} aria-label="Köşk Düğün Salonu ana sayfa">
            <LoadingImage retryMode="auto" showSkeleton={false} src={logo} alt="" width={48} height={48} priority loading="eager" sizes="(max-width: 760px) 39px, 48px" />
            <span>Köşk<span>Düğün Salonu</span></span>
          </Link>
          <nav className={styles.desktopNav} aria-label="Ana menü">{navigationLinks}</nav>
          <Link href="/iletisim" className={styles.contact} aria-current={currentPath === '/iletisim' ? 'page' : undefined}>
            <span className={styles.navLabel}>İletişim</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <button type="button" className={styles.menuButton} aria-controls="mobile-menu"
            aria-expanded={menuOpen} onClick={openMenu}>
            <Menu size={19} aria-hidden="true" /> Menü
          </button>
        </div>
      </header>
      <dialog ref={drawer} id="mobile-menu" className={styles.drawer} aria-labelledby="mobile-menu-title"
        onCancel={event => {
          event.preventDefault();
          closeMenu();
        }}
        onClick={event => {
          if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) {
            closeMenu();
          }
        }}
        onClose={() => setMenuOpen(false)}>
        <div className={styles.drawerHeader}>
          <div className={styles.drawerIdentity}>
            <LoadingImage retryMode="auto" showSkeleton={false} src={logo} alt="" width={40} height={40} placeholder="blur" loading="lazy" sizes="40px" />
            <div>
              <h2 ref={drawerTitle} id="mobile-menu-title" tabIndex={-1}>Köşk</h2>
              <span>Düğün Salonu</span>
            </div>
          </div>
          <button type="button" className={styles.closeButton} aria-label="Menüyü kapat"
            onClick={closeMenu}>
            <X size={24} aria-hidden="true" />
          </button>
        </div>
        <nav className={styles.drawerNav} aria-label="Mobil menü">
          {navigationLinks}
          <Link href="/iletisim" aria-current={currentPath === '/iletisim' ? 'page' : undefined}
            onClick={closeMenu}>
            <span className={styles.navLabel}>İletişim</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </nav>
        <address className={styles.address}>
          <a href="tel:+905382969079"><Phone size={16} aria-hidden="true" /> 0538 296 90 79</a>
          <p>{venueAddress}</p>
        </address>
      </dialog>
    </>
  );
}
