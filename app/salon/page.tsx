import type { Metadata } from 'next';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import hallPhoto from '@/public/images/venue/kosk-salon-genel-yerlesim-ve-ferah-mimari.webp';
import roomPhoto from '@/public/images/polatli-dugun-salonu-gelin-odasi.webp';
import Breadcrumb from '@/components/Breadcrumb';
import FaqAccordion, { FaqItem } from '@/components/FaqAccordion';
import styles from './salon.module.css';

import { buildPageMetadata } from '@/lib/og';

export const metadata: Metadata = buildPageMetadata({
  title: 'Salon Mimarisi & Olanaklar | 1.000 Kişilik Kolonsuz Salon Polatlı',
  description:
    'Polatlı’da 1.000 kişilik ferah kapalı salon, yüksek tavan ferahlığı, geniş dans pisti, güçlü havalandırma, kesintisiz jeneratör ve rahat otopark imkânı.',
  canonicalPath: '/salon',
  keywords: [
    'Polatlı 1.000 kişilik salon',
    'kolonsuz düğün salonu Polatlı',
    'yüksek tavan düğün salonu',
    'düğün salonu otopark Polatlı',
    'Köşk salon olanakları',
    'Polatlı düğün salonu özellikleri',
  ],
  ogTitle: 'Salon Mimarisi & Olanaklar',
  ogSubtitle: '1.000 Kişilik Ferah Düğün Salonu, Yüksek Tavan ve Rahat Park İmkânı',
  ogTag: '1.000 KİŞİLİK DÜĞÜN SALONU',
});

const salonFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Salonda görüşü kapatan kolon var mı?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Hayır, Köşk Düğün Salonu %100 kolonsuz bir mimariye sahiptir. Salonun hiçbir noktasında sahneyi, dans pistini veya nikah masasını kapatan engelleyici kolon bulunmaz.',
      },
    },
    {
      '@type': 'Question',
      name: '1.000 kişilik tam kapasitede havalandırma yeterli midir?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Evet, salonumuz yüksek tavanlı mimarisi ve içeriye sürekli taze hava basan güçlü klima santraliyle donatılmıştır. En kalabalık yaz düğünlerinde dahi basıklık ve havasızlık yaşanmaz.',
      },
    },
    {
      '@type': 'Question',
      name: 'Otopark imkanı ve kapasitesi nedir?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Salonumuzun hemen yanında misafirlerimize özel geniş ve ücretsiz otoparkımız mevcuttur. Konuklarınız park yeri aramakla vakit kaybetmez, park sorunu yaşamaz.',
      },
    },
  ],
};

const venueGroups = [
  {
    title: 'Salon düzeni',
    features: [
      { term: 'Kolonsuz mimari', detail: 'Sahneye ve dans pistine görüşü açık oturma düzeni.' },
      { term: '6,5 metre tavan', detail: 'Açık görüş ve geniş hacim.' },
    ],
  },
  {
    title: 'Davet altyapısı',
    features: [
      { term: 'Ses ve sahne ışıkları', detail: 'Line-array ses sistemi ve hareketli sahne aydınlatması.' },
      { term: 'Jeneratör desteği', detail: 'Elektrik kesintilerinde devreye giren otomatik jeneratör.' },
    ],
  },
  {
    title: 'Konuk erişimi',
    features: [
      { term: 'Geniş özel otopark', detail: 'Misafir araçları için salonun yanında park alanı.' },
      { term: 'Kolay giriş', detail: 'Tekerlekli sandalye ve bebek arabaları için düz giriş ve rampa.' },
    ],
  },
];

const salonFaqItems: FaqItem[] = [
  {
    question: 'Salonda kolon var mı, masalardan sahne görünür mü?',
    answer:
      'Kesinlikle hayır. Köşk Düğün Salonu %100 kolonsuz bir mimariyle inşa edilmiştir. 1.000 kişilik tam kapasitede dahi her masadan sahne, nikah alanı ve geniş dans pisti engelsiz şekilde rahatça izlenebilir.',
  },
  {
    question: '1.000 kişilik tam kapasiteli davetlerde salon havasız kalır mı?',
    answer:
      'Hayır. Yüksek tavanımız ve %100 taze hava sirkülasyonlu iklimlendirme sistemimiz sayesinde salonda hava sürekli yenilenir. Yaz sıcağında ferah ve serin, kış aylarında ideal oda sıcaklığında bir ortam sağlanır.',
  },
  {
    question: 'Misafirlerimiz için otopark var mı ve ücretli midir?',
    answer:
      'Salonumuzun hemen yanında misafirlerimize özel geniş otoparkımız bulunmaktadır ve davetlileriniz için tamamen ücretsizdir. Park sorunu yaşanmaz. Ayrıca salon girişimiz düz ayak ve engelsizdir.',
  },
];

export default function SalonPage() {
  return (
    <div className={styles.salonPage}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(salonFaqSchema) }}
      />

      {/* Breadcrumb Navigation */}
      <Breadcrumb items={[{ label: 'Salon Mimarisi & Olanaklar' }]} />

      {/* Page Header */}
      <section className={styles.pageHero}>
        <div className="container">
          <div className={styles.heroTextWrapper}>
            <h1 className={styles.pageTitle}>Salon mimarisi</h1>
            <p className={styles.pageLead}>Polatlı’da sahneyi ve dans pistini açıkta bırakan kolonsuz bir davet salonu.</p>
          </div>
        </div>
      </section>

      <section className={styles.venueSection} id="mimari" aria-labelledby="mimari-baslik">
        <div className="container">
          <div className={styles.venueIntro}>
            <h2 id="mimari-baslik">Salon altyapısı</h2>
            <p className={styles.capacity}>
              <strong>1.000</strong>
              <span>kişilik kapalı düğün salonu</span>
            </p>
          </div>
          <div className={styles.venueGroups}>
            {venueGroups.map(({ title, features }) => (
              <details key={title} className={styles.venueGroup}>
                <summary>{title}<ChevronDown size={18} aria-hidden="true" /></summary>
                <dl>
                  {features.map(({ term, detail }) => (
                    <div key={term}>
                      <dt>{term}</dt>
                      <dd>{detail}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.airSection} id="havalandirma" aria-labelledby="havalandirma-baslik">
        <div className={`container ${styles.airLayout}`}>
          <div className={styles.airCopy}>
            <h2 id="havalandirma-baslik">Yüksek tavan, ferah salon</h2>
            <p>Kolonsuz yerleşim salonun görüşünü açık tutar. Yüksek tavan ve havalandırma sistemi, kalabalık davetlerde salonun ferahlığını destekler.</p>
            <dl className={styles.airDetails}>
              <div>
                <dt>6,5 metre tavan yüksekliği</dt>
                <dd>Dans pisti ve oturma alanı boyunca geniş bir salon hacmi.</dd>
              </div>
              <div>
                <dt>Taze hava dolaşımı</dt>
                <dd>İçerideki havayı yenileyen iklimlendirme sistemi.</dd>
              </div>
            </dl>
          </div>
          <figure className={styles.airFigure}>
            <div className={styles.airPhoto}>
              <Image
                src={hallPhoto}
                alt="Köşk Düğün Salonu’nun yüksek tavanı ve açık oturma düzeni"
                fill
                sizes="(max-width: 780px) 100vw, (max-width: 1200px) 53vw, 620px"
                placeholder="blur"
                loading="lazy"
              />
            </div>
            <figcaption>Köşk Düğün Salonu’nun iç mekânı</figcaption>
          </figure>
        </div>
      </section>

      <section className={styles.airSection} id="gelin-odasi" aria-labelledby="gelin-odasi-baslik">
        <div className={`container ${styles.airLayout}`}>
          <div className={styles.airCopy}>
            <h2 id="gelin-odasi-baslik">Gelin ve damat odası</h2>
            <p>Düğün öncesinde dinlenebileceğiniz ve son hazırlıklarınızı tamamlayabileceğiniz özel, iklimlendirmeli bir oda.</p>
            <dl className={styles.airDetails}>
              <div>
                <dt>Hazırlık alanı</dt>
                <dd>Boy aynası, aydınlatmalı makyaj masası, giyinme kabini ve özel lavabo.</dd>
              </div>
              <div>
                <dt>Dinlenme ve salona geçiş</dt>
                <dd>Oturma grubu, ikram alanı ve salona doğrudan geçiş.</dd>
              </div>
            </dl>
          </div>
          <figure className={styles.airFigure}>
            <div className={styles.airPhoto}>
              <Image
                src={roomPhoto}
                alt="Aynalı hazırlık alanı ve yeşil koltukta oturan gelin"
                fill
                sizes="(max-width: 780px) 100vw, (max-width: 1200px) 53vw, 620px"
                placeholder="blur"
                loading="lazy"
              />
            </div>
            <figcaption>Gelin hazırlık odası için temsili görsel</figcaption>
          </figure>
        </div>
      </section>

      {/* Sıkça Sorulan Salon Soruları (FaqAccordion ile uyumlu) */}
      <section className="container" style={{ padding: '4.5rem 0' }} id="otopark">
        <div style={{ maxWidth: '860px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '0.82rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-cashmere)', fontWeight: 600 }}>
              Merak Edilen Sorular
            </span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.8rem, 2.8vw, 2.4rem)', color: 'var(--color-anthracite)', margin: '0.4rem 0' }}>
              Salonumuz Hakkında Sıkça Sorulanlar
            </h2>
          </div>

          <FaqAccordion items={salonFaqItems} />
        </div>
      </section>
    </div>
  );
}
