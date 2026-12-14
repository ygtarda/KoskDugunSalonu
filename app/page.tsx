import CopyAddress from '@/components/CopyAddress';
import ReviewInvitation from '@/components/ReviewInvitation';
import Link from 'next/link';
import { ArrowUpRight, MapPin, Phone } from 'lucide-react';
import CinematicHero from '@/components/CinematicHero';
import DavetSeckisi from '@/components/DavetSeckisi';
import VenueCount from '@/components/VenueCount';
import SalonTour from '@/components/SalonTour';
import { venueAddress } from '@/lib/venue-details';
import styles from './page.module.css';

const venueNumbers: { label: string; value: number | null; decimals: number; unit: string }[] = [
  { label: 'Kapasite', value: 1000, decimals: 0, unit: 'kişilik' },
  { label: 'Tavan yüksekliği', value: 6.5, decimals: 1, unit: 'metre' },
];

const [capacity, ceiling] = venueNumbers.map(({ label, value, decimals, unit }) =>
  typeof value === 'number' && Number.isFinite(value)
    ? { label, value: <><VenueCount value={value} decimals={decimals} /> {unit}</> }
    : null
);

const venueFeatures = [
  capacity,
  { label: 'Salon düzeni', value: 'Kolonsuz kapalı alan' },
  ceiling,
  { label: 'Park imkânı', value: 'Salon önü' },
];

export default function HomePage() {
  return (
    <div className={styles.home}>
      <CinematicHero exploreHref="#salon-turu" />

      <div className={styles.wrap}>
        <div className={styles.tourScreen}>
          <SalonTour />
          {(capacity || ceiling) && (
            <section className={styles.overview} id="salon-ozellikleri" aria-labelledby="overview-title">
              <div>
                <h2 id="overview-title">Salon bilgileri</h2>
              </div>
              <dl className={styles.features}>
                {venueFeatures.map((feature) => feature && (
                  <div key={feature.label}>
                    <dt>{feature.label}</dt>
                    <dd>{feature.value}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/polatli-dugun-salonu" prefetch={false} className={styles.weddingLink}>
                Salon ve teklif bilgileri <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </section>
          )}
        </div>
        <DavetSeckisi />
      </div>

      <section className={styles.visit} aria-labelledby="visit-title">
        <div className={`${styles.wrap} ${styles.visitLayout}`}>
          <div className={styles.visitIntro}>
            <h2 id="visit-title">Köşk’te buluşalım.</h2>
            <p>Salonu gezin, davet tarihinizi ve hazırlıklarınızı birlikte konuşalım.</p>
          </div>
          <address className={styles.contact}>
            <div><MapPin size={20} aria-hidden="true" /><p>{venueAddress}</p></div>
            <CopyAddress />
            <a href="tel:+905382969079"><Phone size={18} aria-hidden="true" /> 0538 296 90 79</a>
            <Link href="/iletisim#randevu-formu" className={`btn-enquiry ${styles.appointment}`}>
              Ziyaret talebi gönder <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </address>
        </div>
      </section>
      <div className={styles.wrap}><ReviewInvitation /></div>
    </div>
  );
}
