import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MapConsent } from '@/components/Privacy';
import BookingForm from '@/components/BookingForm';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import Breadcrumb from '@/components/Breadcrumb';
import { ArrowUpRight, MapPin, Phone, Navigation } from 'lucide-react';
import styles from './page.module.css';

import { venueAddress, venueDirectionsUrl, venueLocationUrl, venueParking, venueSchemaId } from '@/lib/venue-details';
import { buildPageMetadata } from '@/lib/og';

export const metadata: Metadata = buildPageMetadata({
  title: "İletişim ve Teklif · Köşk Düğün Salonu Polatlı",
  description: "Köşk Düğün Salonu Polatlı adresi, telefon ve WhatsApp bilgileri. Müsait tarih sorun, teklif alın veya keşif talebi oluşturun.",
  canonicalPath: '/iletisim',
  keywords: [
    'Polatlı düğün salonu iletişim',
    'Köşk düğün salonu telefon',
    'Polatlı düğün salonu adres',
    'Polatlı düğün fiyat teklifi al',
    'Polatlı düğün salonu randevu',
  ],
  ogTitle: 'İletişim & Keşif Randevusu',
  ogSubtitle: 'Gülveren Mah. Kutluhan Sk. No: 2/2 Polatlı · 0538 296 90 79',
  ogTag: 'TARİH VE FİYAT TEKLİFİ',
});

const contactSchema = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Köşk Düğün Salonu İletişim',
  description: 'Köşk Düğün Salonu Polatlı adres, telefon ve randevu sayfası.',
  url: 'https://koskdugunsalonu.com/iletisim',
  mainEntity: { '@id': venueSchemaId },
};

export default function IletisimPage() {
  return (
    <div className={styles.pageWrapper}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />

      {/* Breadcrumb Navigation */}
      <Breadcrumb items={[{ label: 'İletişim & Randevu' }]} />

      {/* Hero Header */}
      <section className={styles.heroSection}>
        <div className="container">
          <div className={styles.heroContent}>
            <div className={styles.heroEyebrow}>
              <span className={styles.eyebrowDot} />
              <span>Bize Ulaşın & Keşfe Davetlisiniz</span>
            </div>
            <h1 className={styles.heroTitle}>İletişim ve Keşif Randevusu</h1>
            <p className={styles.heroSubtitle}>
              Özel davetiniz için salon takvimimizin müsaitliğini öğrenebilir,
              davetiniz için teklif alabilir veya salonumuzu yerinde ziyaret edebilirsiniz.
            </p>
            <p className={`${styles.heroSubtitle} ${styles.mobileHeroSubtitle}`}>
              Müsait tarihleri sorun, teklif alın veya salonu yerinde görün.
            </p>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className={styles.contentSection}>
        <div className="container">
          {/* Üst Blok: Doğrudan İletişim Kanalları & Form (Yan Yana, Eşit Uzunlukta, Form Daha Geniş) */}
          <div className={styles.topCardsGrid}>
            {/* Sol Kart: Doğrudan İletişim Kanalları */}
            <div className={styles.contactInfoCard}>
              <div className={styles.infoCardHeader}>
                <h2 className={styles.infoCardTitle}>Doğrudan İletişim Kanalları</h2>
                <p className={styles.infoCardSubtitle}>
                  Salon takvimi, keşif ziyareti ve teklif için bize ulaşın.
                </p>
              </div>

              <div className={styles.channelList}>
                {/* Telefon */}
                <a href="tel:+905382969079" className={styles.channelItem} id="contact-phone-link" aria-label="0538 296 90 79 numarasını ara">
                  <div className={styles.channelIcon}>
                    <Phone size={19} />
                  </div>
                  <div className={styles.channelDetails}>
                    <span className={styles.channelLabel}>Telefon ile Danışma</span>
                    <span className={styles.channelValuePhone}>0538 296 90 79</span>
                    <span className={styles.channelHint}>Hemen arayarak takvim durumunu sorabilirsiniz.</span>
                  </div>
                </a>

                {/* WhatsApp */}
                <a
                  href="https://wa.me/905382969079?text=Merhaba,%20K%C3%B6%C5%9Fk%20D%C3%BC%C4%9F%C3%BCn%20Salonu%20i%C3%A7in%20bilgi%20ve%20randevu%20almak%20istiyorum."
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.channelItem}
                  id="contact-whatsapp-link"
                >
                  <div className={`${styles.channelIcon} ${styles.whatsappIcon}`}>
                    <WhatsAppIcon />
                  </div>
                  <div className={styles.channelDetails}>
                    <span className={styles.channelLabel}>
                      WhatsApp Danışma
                    </span>
                    <span className={styles.channelValue}>Sohbet Başlatın & Bilgi Alın</span>
                    <span className={styles.compactLabel}>WhatsApp</span>
                    <span className={styles.channelHint}>Görseller ve canlı müsaitlik bilgisi için yazın.</span>
                  </div>
                </a>

                <a href={venueLocationUrl} target="_blank" rel="noopener noreferrer"
                  className={`${styles.channelItem} ${styles.locationChannel}`} id="contact-location-link"
                  aria-label={`Salon adresini Google Haritalar’da aç: ${venueAddress}`}>
                  <div className={styles.channelIcon}>
                    <MapPin size={19} aria-hidden="true" />
                  </div>
                  <div className={styles.channelDetails}>
                    <span className={styles.channelLabel}>Salon Adresi</span>
                    <span className={styles.channelValue}>{venueAddress}</span>
                    <span className={styles.channelHint}>{venueParking}</span>
                  </div>
                  <ArrowUpRight className={styles.locationArrow} size={17} aria-hidden="true" />
                </a>

                <a href={venueDirectionsUrl} target="_blank" rel="noopener noreferrer"
                  className={`${styles.channelItem} ${styles.mobileDirections}`} id="contact-mobile-directions-link">
                  <div className={styles.channelIcon}><Navigation size={19} aria-hidden="true" /></div>
                  <span className={styles.compactLabel}>Yol tarifi</span>
                </a>
              </div>
            </div>

            {/* Sağ Kolon: 3 Adımlı Rezervasyon Formu */}
            <div className={styles.formColumn} id="randevu-formu" tabIndex={-1}>
              <Suspense fallback={<div style={{ minHeight: '520px' }} />}>
                <BookingForm presentation="letter" />
              </Suspense>
            </div>
          </div>

          {/* Alt Blok: Tam Genişlikte Panoramik Harita Kartı (Üst blokların toplam genişliğinde) */}
          <div className={styles.fullWidthMapCard}>
            <div className={styles.mapCardHeader}>
              <div>
                <h2 className={styles.mapCardTitle}>Polatlı Konum Haritası</h2>
                <div className={styles.mapAddressBadge}>
                  <MapPin size={14} style={{ color: 'var(--color-champagne)' }} />
                  <span>{venueAddress}</span>
                </div>
                <p className={styles.compactParking}>{venueParking}</p>
              </div>
              <a
                href={venueDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mapExternalLink}
                id="contact-map-external-link"
              >
                <Navigation size={14} />
                <span>Google Haritalar’da yol tarifi</span>
              </a>
            </div>

            <div className={styles.mapFrameWrapper}>
              <MapConsent>
                <iframe
                  title="Köşk Düğün Salonu Polatlı Haritası"
                  src="https://maps.google.com/maps?q=Polatl%C4%B1%20K%C3%B6%C5%9Fk%20d%C3%BC%C4%9F%C3%BCn%20salonu%2C%20G%C3%BClveren%2C%20Kutluhan%20Sk.%202%2F2%2C%2006960%20Polatl%C4%B1%2FAnkara&t=&z=16&ie=UTF8&iwloc=&output=embed"
                  className={styles.mapFrame}
                  loading="lazy"
                  allowFullScreen
                />
              </MapConsent>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
