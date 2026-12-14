import ReviewInvitation from '@/components/ReviewInvitation';
import Link from 'next/link';
import { CalendarCheck, Phone, Sparkles } from 'lucide-react';
import GoogleReviewsWidget from '@/components/GoogleReviewsWidget';
import styles from './referanslar.module.css';

export default function ReferanslarClient() {
  return (
    <div className={styles.pageWrapper}>
      <section className={styles.heroSection}>
        <div className="container">
          <h1 className={styles.heroTitle}>Misafir yorumları</h1>
          <p className={styles.heroSubtitle}>
            Köşk Düğün Salonu hakkındaki güncel puanı ve yorumları Google Haritalar profilimizden inceleyebilirsiniz.
          </p>
          <GoogleReviewsWidget />
          <ReviewInvitation />
        </div>
      </section>

      {/* 3. Pre-footer CTA Bölümü */}
      <section className={styles.ctaSection}>
        <div className="container">
          <Sparkles size={28} style={{ color: 'var(--color-champagne)', margin: '0 auto 1rem auto' }} />
          <h2 className={styles.ctaTitle}>
            Siz de Özel Davetiniz İçin Tarih Müsaitliğini Sorgulayın
          </h2>
          <p className={styles.ctaDesc}>
            1.000 kişilik ferah salonumuz, yüksek tavanımız ve salon önündeki park imkânıyla
            en özel gününüzü birlikte planlayalım.
          </p>
          <div className={styles.ctaButtons}>
            <Link
              href="/iletisim#randevu-formu"
              className="btn btn-primary"
              id="referanslar-cta-booking"
            >
              <CalendarCheck size={18} />
              <span>Keşif & Fiyat Teklifi Alın</span>
            </Link>
            <a
              href="tel:+905382969079"
              className="btn btn-outline"
              style={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.4)' }}
              id="referanslar-cta-phone"
            >
              <Phone size={16} />
              <span>0538 296 90 79</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
