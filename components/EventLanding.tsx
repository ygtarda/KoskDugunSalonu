import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getLandingSummary } from '@/lib/landing-pages';
import type { LandingPageData } from '@/lib/landing-pages/types';
import styles from './EventLanding.module.css';

export default function EventLanding({ page }: { page: LandingPageData }) {
  const { title, description } = getLandingSummary(page);
  const url = `https://koskdugunsalonu.com/${page.slug}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'tr-TR',
    about: { '@id': 'https://koskdugunsalonu.com/#venue' },
  };

  return (
    <article className={`container ${styles.summary}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <p className={styles.location}>Köşk Düğün Salonu · Polatlı, Ankara</p>
      <h1>{title}</h1>
      <p className={styles.description}>{description}</p>
      <p>Gülveren, Kutluhan Sk. No: 2/2, 06960 Polatlı / Ankara</p>
      <Link href="/iletisim" className={styles.contact}>Salon iletişimi <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </article>
  );
}
