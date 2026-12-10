import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ArrowUpRight, MapPin, Phone } from 'lucide-react';
import BookingForm from '@/components/BookingForm';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { buildPageMetadata } from '@/lib/og';
import { venueAddress, venueDirectionsUrl, venueName, venueTelephone } from '@/lib/venue-details';
import styles from './page.module.css';

export const metadata: Metadata = buildPageMetadata({
  title: 'İletişim · Köşk Düğün Salonu',
  description: 'Köşk Düğün Salonu’ndan keşif randevusu ve teklif alın. Telefon, WhatsApp ve yol tarifi bilgilerine ulaşın.',
  canonicalPath: '/iletisim-yeni',
  ogTitle: 'İletişim',
  ogSubtitle: venueAddress,
  ogTag: 'RANDEVU VE TEKLİF',
});

export default function NewContactPage() {
  return (
    <section className={styles.page} aria-labelledby="contact-heading">
      <div className={styles.layout}>
        <header className={styles.intro}>
          <p className={styles.venueName}>{venueName}</p>
          <h1 id="contact-heading">İletişim</h1>
          <p className={styles.description}>
            Davetiniz için müsait tarihleri sorun, teklif alın veya salonu yerinde görmek için keşif randevusu isteyin.
          </p>
        </header>

        <div className={styles.form} id="randevu-formu" tabIndex={-1}>
          <Suspense fallback={<div className={styles.formPlaceholder} />}>
            <BookingForm presentation="letter" />
          </Suspense>
        </div>

        <div className={styles.channels}>
          <h2>Doğrudan ulaşın</h2>
          <a className={styles.channel} href={`tel:${venueTelephone}`}>
            <Phone size={18} aria-hidden="true" />
            <span><small>Telefon</small>0538 296 90 79</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a className={styles.channel} href={`https://wa.me/${venueTelephone.slice(1)}`} target="_blank" rel="noopener noreferrer">
            <span className={styles.whatsapp}><WhatsAppIcon /></span>
            <span><small>WhatsApp</small>Mesaj yazın</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a className={styles.channel} href={venueDirectionsUrl} target="_blank" rel="noopener noreferrer">
            <MapPin size={18} aria-hidden="true" />
            <span><small>Yol tarifi</small>{venueAddress}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
