import GuestDirections from '@/components/GuestDirections';
import { venueAddress, venueParking, venueAir, venueGenerator, venueSeating, venueDirectionsUrl } from '@/lib/venue-details';
import type { Metadata } from 'next';
import LoadingImage from '@/components/LoadingImage';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, MapPin, Navigation } from 'lucide-react';
import panorama from '@/public/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp';
import danceFloor from '@/public/images/venue/kosk-tiffany-sandalyeler-ve-genis-dans-pisti.webp';
import hallPhoto from '@/public/images/venue/kosk-salon-genel-yerlesim-ve-ferah-mimari.webp';
import Breadcrumb from '@/components/Breadcrumb';
import FaqAccordion, { FaqItem } from '@/components/FaqAccordion';
import SalonLayoutMotion from './SalonLayoutMotion';
import styles from './salon.module.css';

import { buildPageMetadata } from '@/lib/og';

export const metadata: Metadata = buildPageMetadata({
  title: "Salon Özellikleri ve Otopark · Köşk Polatlı",
  description: "Köşk’ün Polatlı’daki kapalı salonunu, 6,5 metre tavanını, kolonsuz mimarisini ve salon önündeki park imkânını inceleyin.",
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

const venueGroups = [
  {
    title: 'Salon düzeni',
    features: [
      { term: 'Kolonsuz mimari', detail: 'Sahneye ve dans pistine görüşü açık oturma düzeni.' },
      { term: '6,5 metre tavan', detail: 'Açık görüş ve geniş hacim.' },
      { term: 'Oturma düzeni', detail: venueSeating },
    ],
  },
  {
    title: 'Davet altyapısı',
    features: [
      { term: 'Ses ve sahne ışıkları', detail: 'Ses sistemi ve sahne aydınlatması.' },
      { term: 'Jeneratör desteği', detail: venueGenerator },
    ],
  },
  {
    title: 'Konuk erişimi',
    features: [
      { term: 'Salon önünde park', detail: venueParking },
      { term: 'Kolay giriş', detail: 'Tekerlekli sandalye ve bebek arabaları için düz giriş ve rampa.' },
    ],
  },
];

const salonFaqItems: FaqItem[] = [
  {
    question: 'Salonda kolon var mı, masalardan sahne görünür mü?',
    answer:
      'Salon kolonsuzdur. Sahne ve dans pisti salonun açık görüş alanındadır.',
  },
  {
    question: 'Salonda klima ve açılabilir pencere var mı?',
    answer:
      venueAir,
  },
  {
    question: 'Misafirler araçlarını nereye park edebilir?',
    answer:
      venueParking,
  },
];

export default function SalonPage() {
  return (
    <SalonLayoutMotion>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: salonFaqItems.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        }) }}
      />

      <div className={styles.venueHero}>
        <Breadcrumb items={[{ label: 'Salon Mimarisi & Olanaklar' }]} />

        <section className={styles.pageHero} aria-labelledby="salon-baslik">
          <div className="container">
            <div className={styles.heroTextWrapper} data-salon-motion>
              <h1 id="salon-baslik" className={styles.pageTitle}>Salon mimarisi</h1>
              <p className={styles.pageLead}>Polatlı’da sahneyi ve dans pistini açıkta bırakan kolonsuz bir davet salonu.</p>
              <div className={styles.mobilePanorama}>
                <LoadingImage src={panorama} alt="Köşk’ün salonunda dans pisti ve misafir masalarının geniş açıdan görünümü" fill sizes="(max-width: 780px) 94vw, 1px" priority loading="eager" />
              </div>
              <ul className={styles.mobileFacts} aria-label="Salonun temel özellikleri">
                <li><strong>1.000</strong><span>kişi kapasite</span></li>
                <li><strong>6,5 m</strong><span>tavan yüksekliği</span></li>
                <li><strong>Salon önü</strong><span>park imkânı</span></li>
              </ul>
              <Link href="/iletisim#randevu-formu" className={`btn btn-enquiry ${styles.mobileOffer}`}>
                Tarih ve teklif al <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className={`container ${styles.mobileOverview}`} aria-labelledby="salon-ozellikleri-baslik">
          <h2 id="salon-ozellikleri-baslik">Salon özellikleri</h2>
          <figure>
            <div className={styles.mobileDetailPhoto}>
              <LoadingImage src={danceFloor} alt="Misafir sandalyeleri ve Köşk salonunun dans pisti" fill sizes="(max-width: 780px) 94vw, 1px" placeholder="blur" loading="lazy" />
            </div>
            <figcaption>
              <span>Misafir masaları ve dans pisti</span>
              <Link href="/galeri?gorunum=klasik" className={styles.mobileGallery}>
                Tüm fotoğraflar <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </figcaption>
          </figure>
          <details className="animated-disclosure slow-disclosure">
            <summary>Salon olanakları <ChevronDown size={16} aria-hidden="true" /></summary>
            <dl>
              <div><dt>Oturma düzeni</dt><dd>{venueSeating}</dd></div>
              <div><dt>Davet altyapısı</dt><dd>Sahne, geniş dans pisti ve jeneratör.</dd></div>
              <div><dt>Havalandırma</dt><dd>Klima ve geniş, açılabilir pencereler.</dd></div>
            </dl>
          </details>
        </section>

        <section className={styles.mobileLocation} aria-labelledby="salon-konum-baslik">
          <div className="container">
            <h2 id="salon-konum-baslik">Konum ve park</h2>
            <address><MapPin size={17} aria-hidden="true" />{venueAddress}</address>
            <p>{venueParking}</p>
            <div className={styles.mobileLinks}>
              <a href={venueDirectionsUrl} target="_blank" rel="noopener noreferrer">
                <Navigation size={16} aria-hidden="true" /> Yol tarifi
              </a>
              <Link href="/sss">Sıkça sorulan sorular <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section className={styles.venueSection} id="mimari" aria-labelledby="mimari-baslik">
          <div className={styles.venueSurface} data-salon-motion="surface" aria-hidden="true" />
          <div className="container">
            <div className={styles.venueIntro} data-salon-motion>
              <h2 id="mimari-baslik">Salon altyapısı</h2>
              <p className={styles.capacity}>
                <strong>1.000</strong>
                <span>kişilik kapalı düğün salonu</span>
              </p>
            </div>
            <div className={styles.venueGroups} data-venue-groups>
              {venueGroups.map(({ title, features }) => (
                <details key={title} className={`animated-disclosure ${styles.venueGroup}`} data-salon-motion>
                  <summary>{title}<ChevronDown size={19} aria-hidden="true" /></summary>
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
      </div>

      <div data-salon-motion>
        <section className={styles.airSection} id="havalandirma" aria-labelledby="havalandirma-baslik">
          <div className={`container ${styles.airLayout}`}>
            <div className={styles.airCopy}>
              <h2 id="havalandirma-baslik">Yüksek tavan, ferah salon</h2>
              <p>Kolonsuz yerleşim salonun görüşünü açık tutar. Geniş, açılabilir pencereler ve klimalar bulunur.</p>
              <dl className={styles.airDetails}>
                <div>
                  <dt>6,5 metre tavan yüksekliği</dt>
                  <dd>Dans pisti ve oturma alanı boyunca geniş bir salon hacmi.</dd>
                </div>
                <div>
                  <dt>Açılabilir pencereler</dt>
                  <dd>Geniş pencereler açılarak salon havalandırılabilir.</dd>
                </div>
              </dl>
            </div>
            <figure className={styles.airFigure}>
              <div className={styles.airPhoto}>
                <LoadingImage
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

        <div className="container">
          <GuestDirections />
        </div>

        {/* Sıkça Sorulan Salon Soruları (FaqAccordion ile uyumlu) */}
        <section className={`container ${styles.faqSection}`} id="otopark">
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
            <Link href="/polatli-dugun-salonu" className={styles.weddingLink}>
              Polatlı düğün salonu ve teklif bilgileri <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </SalonLayoutMotion>
  );
}
