import LoadingImage from '@/components/LoadingImage';
import ReviewInvitation from '@/components/ReviewInvitation';
import ballroom from '@/public/images/venue/kosk-ana-balo-salonu-genel-perspektif.webp';
import { venueParking, venueSeating, venueAir, venueGenerator, venueBridalRoom, outsideServices, venueTelephone } from '@/lib/venue-details';
import type { Metadata } from 'next';
import Link from 'next/link';
import FaqAccordion, { type FaqItem } from '@/components/FaqAccordion';
import { GOOGLE_BUSINESS_URL } from '@/data/reviews';
import Breadcrumb from '@/components/Breadcrumb';
import styles from './page.module.css';
import { ArrowUpRight, CalendarCheck, Check, MapPin, MessageSquare, Flower2 } from 'lucide-react';

import { buildPageMetadata } from '@/lib/og';

export const metadata: Metadata = buildPageMetadata({
  title: "Köşk Düğün Salonu Sıkça Sorulan Sorular",
  description: "Kapasite, park, tarih, ziyaret ve yemekli düğün hakkında Köşk Düğün Salonu’na sık sorulan soruların yanıtları.",
  canonicalPath: '/sss',
  keywords: [
    'Polatlı düğün salonu yorumları',
    'Köşk düğün salonu tavsiyeler',
    'Polatlı düğün salonu sıkça sorulan sorular',
    'Polatlı düğün fiyatı nasıl belirlenir',
  ],
  ogTitle: 'Sıkça Sorulan Sorular (SSS)',
  ogSubtitle: 'Kapasite, Fiyatlandırma, Otopark, İkramlar ve Rezervasyon Süreci',
  ogTag: 'MERAK EDİLENLER',
});

const faqGroups: { id: string; title: string; icon: typeof MapPin; items: FaqItem[] }[] = [
  {
    id: 'salon-ve-ulasim',
    icon: MapPin,
    title: 'Salon ve ulaşım',
    items: [
      {
        question: 'Salon kaç kişilik?',
        answer: `Salonumuz kolonsuzdur ve 1.000 kişiye kadar davetli ağırlayabilir. ${venueSeating}`,
      },
      { question: 'Araçlar nereye park edilir?', answer: venueParking },
      { question: 'Klima ve pencere var mı?', answer: venueAir },
    ],
  },
  {
    id: 'tarih-ve-teklif',
    icon: CalendarCheck,
    title: 'Tarih ve teklif',
    items: [
      {
        question: 'Nasıl rezervasyon yaparım?',
        answer: 'Tarih, rezervasyon ve ödeme koşullarını öğrenmek için bizimle iletişime geçebilirsiniz.',
      },
      {
        question: 'Teklif almak için hangi bilgileri paylaşmalıyım?',
        answer: 'Davet türünüzü, istediğiniz tarihi, gündüz veya akşam seansı tercihinizi ve tahmini davetli sayınızı paylaşabilirsiniz. Yemek tercihinizi de belirtirseniz hizmet kapsamını birlikte görüşebiliriz.',
      },
      {
        question: 'Salonu önceden görebilir miyim?',
        answer: 'Salonu gezmek ve davet hazırlıklarını konuşmak için iletişim sayfasından ziyaret talebi gönderebilirsiniz.',
      },
    ],
  },
  {
    id: 'davet-hazirliklari',
    icon: Flower2,
    title: 'Davet hazırlıkları',
    items: [
      { question: 'Dışarıdan hizmet alabilir miyiz?', answer: outsideServices },
      { question: 'Salonda gelin odası var mı?', answer: venueBridalRoom },
      { question: 'Salonda jeneratör var mı?', answer: venueGenerator },
    ],
  },
];

const planningDetails = ['Davet türünüz ve düşündüğünüz tarih', 'Tahmini davetli sayınız', 'Varsa yemek ve ikram tercihleriniz'];
const whatsappText = encodeURIComponent('Merhaba, Köşk Düğün Salonu hakkında sorum var.');

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqGroups.flatMap(({ items }) => items).map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
  })),
};

export default function SssPage() {
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Breadcrumb items={[{ label: 'Sıkça Sorulan Sorular' }]} />

      <header className={`container ${styles.intro}`}>
        <h1>Sıkça Sorulan Sorular</h1>
        <p>Kapasite, otopark, rezervasyon ve davet hazırlıklarıyla ilgili yanıtlar.</p>
        <nav className={styles.topics} aria-label="Soru konuları">
          {faqGroups.map(({ id, title, icon: Icon }) => (
            <a key={id} href={`#${id}`}>
              <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
              {title}
            </a>
          ))}
        </nav>
      </header>

      <div className={`container ${styles.layout}`}>
        <div className={styles.questions}>
          {faqGroups.map(({ id, title, items }, index) => (
            <section key={id} id={id} className={styles.group} aria-labelledby={`${id}-baslik`}>
              <h2 id={`${id}-baslik`}>{title}</h2>
              <FaqAccordion items={items} openFirst={index === 0} />
            </section>
          ))}
          <p className={styles.reviews} data-reveal-fade>
            <a href={GOOGLE_BUSINESS_URL} target="_blank" rel="noopener noreferrer">
              Google Haritalar’da misafir yorumları
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </p>
        </div>

        <div className={styles.sidebar}>
          <aside className={styles.planning} aria-labelledby="gorusme-baslik">
            <div className={styles.note}>
              <h2 id="gorusme-baslik">Görüşmeye hazırlık</h2>
              <p>İlk görüşmede bu bilgileri paylaşabilirsiniz.</p>
              <ul>
                {planningDetails.map((detail) => (
                  <li key={detail}><Check size={16} aria-hidden="true" />{detail}</li>
                ))}
              </ul>
              <Link href="/iletisim#randevu-formu" className={styles.offer} id="sss-cta-iletisim-btn">
                <CalendarCheck size={18} aria-hidden="true" /> Tarih ve teklif al
              </Link>
            </div>
            <div className={styles.directContact}>
              <p>Aklınızda başka bir soru mu var?</p>
              <a
                href={`https://wa.me/${venueTelephone.slice(1)}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                id="sss-cta-whatsapp-btn"
              >
                <MessageSquare size={17} aria-hidden="true" /> WhatsApp’tan sorun
              </a>
            </div>
          </aside>

          <div className={styles.extras}>
            <div className={styles.gallery}>
              <LoadingImage
                src={ballroom}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 840px) 50vw, (max-width: 940px) 280px, (max-width: 1200px) 32vw, 384px"
                loading="lazy"
                placeholder="blur"
              />
              <Link href="/galeri" className={styles.caption}>
                <span>Salonu keşfedin</span>
                <span>Galeriyi aç <ArrowUpRight size={17} aria-hidden="true" /></span>
              </Link>
            </div>
            <ReviewInvitation compact />
          </div>
        </div>
      </div>
    </div>
  );
}
