import { venueSchemaId } from '@/lib/venue-details';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { buildPageMetadata } from '@/lib/og';
import { landingPages } from '@/lib/landing-pages';
import weddingPhoto from '@/public/images/venue/kosk-ilk-dans-sis-bulutu.webp';
import hennaPhoto from '@/public/images/venue/kosk-sahne-mor-isik-gosterisi.webp';
import engagementPhoto from '@/public/images/venue/kosk-nisan-soz-ozel-konsept-aynasi.webp';
import celebrationPhoto from '@/public/images/venue/kosk-dans-pisti-spot-isik-sov.webp';
import graduationPhoto from '@/public/images/venue/kosk-ziyafet-masalari-ve-orkestra-gorunumu.webp';
import corporatePhoto from '@/public/images/venue/kosk-dev-projeksiyon-ve-sahne-duzeni.webp';
import ServiceSelector from './ServiceSelector';
import styles from './hizmetler.module.css';

export const metadata: Metadata = buildPageMetadata({
  title: "Düğün ve Davet Hizmetleri · Köşk Polatlı",
  description: "Polatlı’da düğün, kına, nişan, sünnet, mezuniyet ve kurumsal davetleri inceleyin. Tarih ve teklif isteyin.",
  canonicalPath: '/hizmetler',
  keywords: ['Polatlı düğün salonu', 'Polatlı kına gecesi', 'Polatlı nişan salonu', 'Polatlı davet salonu'],
  ogTitle: 'Davetler ve Organizasyon Hizmetleri',
  ogSubtitle: 'Köşk Düğün Salonu · Polatlı, Ankara',
  ogTag: 'Davetler',
});

const services = [
  {
    id: 'dugun',
    label: 'Düğün',
    title: 'Düğün daveti',
    image: weddingPhoto,
    alt: 'Köşk’te sahne ışıkları altında ilk dans',
    description: 'Nikâh, ilk dans ve kutlama için aynı salonda buluşun. 1.000 kişilik kolonsuz salonun masa düzenini davetli listenize göre görüşelim.',
    topics: ['İlk dans ve sahne düzeni', 'Gelin odası', 'Yemekli ve pastalı ikram seçenekleri'],
  },
  {
    id: 'kina',
    label: 'Kına gecesi',
    title: 'Kına gecesi',
    image: hennaPhoto,
    alt: 'Köşk Düğün Salonu’nda mor ışıklarla aydınlatılan sahne',
    description: 'Kına merasimi ve eğlenceyi geniş dans pisti çevresinde planlayın. Sahne kurulumunu ve misafir düzenini birlikte konuşalım.',
    topics: ['Kına sahnesi ve arka fon', 'Müzik ve aydınlatma', 'Pasta ve ikram seçenekleri'],
  },
  {
    id: 'nisan',
    label: 'Nişan ve söz',
    title: 'Nişan ve söz töreni',
    image: engagementPhoto,
    alt: 'Salonda nişan ve söz töreni için hazırlanmış karşılama aynası',
    description: 'Ailelerinizle bir araya geleceğiniz söz veya nişan töreni için sahne ve masa düzenini davetinize göre belirleyin.',
    topics: ['Merasim sahnesi ve fotoğraf fonu', 'Masa yerleşimi ve salon süslemesi', 'Pasta ve ikram seçenekleri'],
  },
  {
    id: 'sunnet',
    label: 'Sünnet düğünü',
    title: 'Sünnet düğünü',
    image: celebrationPhoto,
    alt: 'Köşk Düğün Salonu’nun geniş dans pistinde sahne ışıkları',
    description: 'Ailenizi ve yakınlarınızı kapalı salonda ağırlayın. Karşılama, merasim ve eğlence akışını davetli sayınıza göre görüşelim.',
    topics: ['Karşılama ve merasim düzeni', 'Dans pisti ve müzik', 'Yemekli ve pastalı ikram seçenekleri'],
  },
  {
    id: 'mezuniyet',
    label: 'Mezuniyet',
    title: 'Mezuniyet kutlaması',
    image: graduationPhoto,
    alt: 'Köşk Düğün Salonu’nda davet masaları ve dans pisti',
    description: 'Mezuniyet kutlamanızı öğrenciler ve aileler için birlikte planlayalım. Sahne akışına ve katılımcı sayısına uygun yerleşimi görüşelim.',
    topics: ['Sahne ve konuşma düzeni', 'Masa yerleşimi', 'Yemek ve ikram seçenekleri'],
  },
  {
    id: 'kurumsal',
    label: 'Kurumsal davet',
    title: 'Kurumsal davet ve gala',
    image: corporatePhoto,
    alt: 'Köşk Düğün Salonu’nun projeksiyon ekranı ve sahne düzeni',
    description: 'Yemekli toplantılar ve gala davetleri için salon düzenini etkinliğinizin akışına ve katılımcı sayısına göre planlayın.',
    topics: ['Projeksiyon, ses ve sahne altyapısı', 'Konuşmacı ve oturma düzeni', 'Yemekli ve kokteyl seçenekleri'],
  },
].map((service) => ({
  ...service,
  landing: landingPages.find((page) => page.serviceAnchor === service.id),
}));

const servicesSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Köşk Düğün Salonu davet hizmetleri',
  itemListElement: services.map(({ id, title, description }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Service',
      name: title,
      description,
      url: `https://koskdugunsalonu.com/hizmetler#${id}`,
      provider: { '@id': venueSchemaId },
    },
  })),
};

export default function HizmetlerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesSchema) }} />
      <Breadcrumb items={[{ label: 'Davet hizmetleri', href: '/hizmetler' }]} />

      <section className={`container ${styles.services}`} aria-labelledby="services-title">
        <div className={styles.intro}>
          <h1 id="services-title">Davetinizi planlayın</h1>
          <p>Davet türünüzü seçin, salon düzenini inceleyin ve tarihiniz için teklif isteyin.</p>
        </div>
        <ServiceSelector options={services.map((service, index) => ({
          id: service.id,
          label: service.label,
          content: (
            <>
              <div className={styles.photo}>
                <Image src={service.image} alt={service.alt} fill
                  sizes="(max-width: 760px) 89vw, (max-width: 1200px) 49vw, 615px"
                  priority={index === 0} loading={index === 0 ? 'eager' : 'lazy'}
                  placeholder="blur" />
              </div>
              <div className={styles.copy}>
                <h2>{service.title}</h2>
                <p>{service.description}</p>
                <Link href={`/iletisim?paket=${service.id}#randevu-formu`} className={`btn-enquiry ${styles.offer}`}>
                  Bu davet için teklif iste <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <details className={`animated-disclosure ${styles.details}`}>
                  <summary>Planlanabilecek ayrıntılar <ChevronDown size={17} aria-hidden="true" /></summary>
                  <ul>{service.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
                  {service.landing && (
                    <Link href={`/${service.landing.slug}`} className={styles.detailLink}>
                      {service.landing.title} <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                </details>
              </div>
            </>
          ),
        }))} />
        <div className={styles.more}>
          <Link href="/salon">Salon olanakları <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link href="/galeri">Fotoğraf galerisi <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link href="/sss">Sıkça sorulan sorular <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}
