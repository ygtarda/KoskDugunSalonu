import CopyAddress from './CopyAddress';
import { eventHeroSizes } from '@/lib/hero-sizes';
import LoadingImage from '@/components/LoadingImage';
import Link from 'next/link';
import { ArrowUpRight, Navigation } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import type { LandingPageData } from '@/lib/landing-pages/types';
import { venueAddress, venueDirectionsUrl, venueParking, venueSchemaId } from '@/lib/venue-details';
import styles from './EventLanding.module.css';

export default function EventLanding({ page }: { page: LandingPageData }) {
  const path = `/${page.slug}`;
  const url = `https://koskdugunsalonu.com${path}`;
  const offerUrl = `/iletisim?paket=${page.serviceAnchor}#randevu-formu`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'tr-TR',
    about: { '@id': venueSchemaId },
    dateModified: page.lastModified,
  };

  return (
    <>
      <Breadcrumb items={[{ label: 'Davet hizmetleri', href: '/hizmetler' }, { label: page.title, href: path }]} />
      <article className={`container ${styles.landing}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.location}>Köşk Düğün Salonu, Ankara</p>
            <h1>{page.heading ?? page.title}</h1>
            <p className={styles.lead}>{page.lead}</p>
            <div className={styles.actions}>
              <Link href={offerUrl} className={`btn-enquiry ${styles.offer}`}>
                Tarih ve teklif al <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/galeri" className={styles.textLink}>Fotoğrafları gör</Link>
            </div>
          </div>
          <div className={styles.panorama}>
            <LoadingImage src={page.hero.image} alt={page.hero.alt} fill priority loading="eager" placeholder="blur"
              sizes={eventHeroSizes} />
          </div>
        </header>

        {page.serviceAnchor === 'dugun' && (
          <dl className={styles.facts}>
            <div><dt>Kapasite</dt><dd>1.000 kişilik kapalı salon</dd></div>
            <div><dt>Tavan yüksekliği</dt><dd>6,5 metre</dd></div>
            <div><dt>Park imkânı</dt><dd>Salon önü</dd></div>
          </dl>
        )}

        <div className={styles.details}>
          <div className={styles.sections}>
            {page.sections.map(({ heading, text }) => (
              <section key={heading}>
                <h2>{heading}</h2>
                <p>{text}</p>
              </section>
            ))}
          </div>
          <figure className={styles.figure}>
            <div className={styles.detailPhoto}>
              <LoadingImage src={page.detailPhoto.image} alt={page.detailPhoto.alt} fill loading="lazy" placeholder="blur"
                sizes="(max-width: 800px) calc(100vw - 2rem), (max-width: 1200px) 40vw, 470px" />
            </div>
            {page.serviceAnchor === 'dugun' && <figcaption>Köşk’te yuvarlak masa düzeni</figcaption>}
          </figure>
        </div>

        <section className={styles.visit} aria-labelledby="landing-visit-title">
          <div>
            <h2 id="landing-visit-title">Salonu yerinde görün</h2>
            <address>{venueAddress}</address>
            <CopyAddress />
            <p>{venueParking}</p>
          </div>
          <div className={styles.actions}>
            <a className={styles.textLink} href={venueDirectionsUrl} target="_blank" rel="noopener noreferrer">
              <Navigation size={16} aria-hidden="true" /> Yol tarifi
            </a>
            <Link href="/salon" className={styles.textLink}>Salon özellikleri</Link>
          </div>
        </section>
      </article>
    </>
  );
}
