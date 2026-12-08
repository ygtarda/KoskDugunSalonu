import type { Metadata } from 'next';
import Link from 'next/link';
import { Home } from 'lucide-react';
import styles from './not-found.module.css';

export const metadata: Metadata = {
  title: { absolute: "Sayfa Bulunamadı · Köşk" },
  description: "Aradığınız sayfa bulunamadı. Köşk Düğün Salonu’nun ana sayfasına dönün.",
  alternates: { canonical: null },
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className={styles.errorWrapper}>
      <article className={styles.errorCard} aria-labelledby="not-found-heading">
        <div className={styles.errorCode} aria-hidden="true">404</div>
        <h1 id="not-found-heading" className={styles.title}>Aradığınız sayfa bulunamadı.</h1>
        <Link href="/" className={styles.primaryBtn} id="not-found-home-btn">
          <Home size={18} aria-hidden="true" />
          Ana sayfaya dön
        </Link>
      </article>
    </div>
  );
}
