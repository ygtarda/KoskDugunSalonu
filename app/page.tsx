import Link from 'next/link';
import { ArrowUpRight, MapPin, Phone } from 'lucide-react';
import CinematicHero from '@/components/CinematicHero';
import SalonTour from '@/components/SalonTour';
import styles from './page.module.css';

const venueFeatures = [
  { label: 'Kapasite', value: '1.000 kişilik' },
  { label: 'Salon düzeni', value: 'Kolonsuz kapalı alan' },
  { label: 'Tavan yüksekliği', value: '6,5 metre' },
  { label: 'Misafirler için', value: 'Salon önünde park imkânı' },
];

export default function HomePage() {
  return (
    <div className={styles.home}>
      <CinematicHero exploreHref="#salon-turu" />

      <div className={styles.wrap}>
        <div className={styles.tourScreen}>
          <SalonTour />
          <section className={styles.overview} id="salon-ozellikleri" aria-labelledby="overview-title">
            <h2 id="overview-title">Salon bilgileri</h2>
            <dl className={styles.features}>
              {venueFeatures.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <section className={styles.visit} aria-labelledby="visit-title">
        <div className={`${styles.wrap} ${styles.visitLayout}`}>
          <div className={styles.visitIntro}>
            <h2 id="visit-title">Köşk’te buluşalım.</h2>
            <p>Salonu gezin, davet tarihinizi ve hazırlıklarınızı birlikte konuşalım.</p>
          </div>
          <address className={styles.contact}>
            <div><MapPin size={20} aria-hidden="true" /><p>Gülveren, Kutluhan Sk. No: 2/2,<br />06960 Polatlı / Ankara</p></div>
            <a href="tel:+905382969079"><Phone size={18} aria-hidden="true" /> 0538 296 90 79</a>
            <Link href="/iletisim#randevu-formu" className={`btn-enquiry ${styles.appointment}`}>
              Ziyaret talebi gönder <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </address>
        </div>
      </section>
    </div>
  );
}
