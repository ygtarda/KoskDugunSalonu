import welcomeMirror from '@/public/images/venue/kosk-nisan-soz-ozel-konsept-aynasi.webp';
import photoCorner from '@/public/images/venue/kosk-soz-nisan-fotograf-kosesi.webp';
import type { LandingPageData } from './types';

export const nisanPage: LandingPageData = {
  slug: 'polatli-nisan-soz-salonu',
  title: 'Polatlı Nişan ve Söz Salonu',
  description: "Polatlı’da söz ve nişan töreni için Köşk’ün merasim alanını, misafir düzenini ve fotoğraf köşesini inceleyin.",
  lead: 'Söz veya nişan töreniniz için misafir masalarını merasim alanına göre planlayın. Karşılamadan aile fotoğraflarına kadar davetin akışını birlikte görüşelim.',
  hero: { image: welcomeMirror, alt: 'Köşk’te nişan ve söz töreni için hazırlanmış karşılama aynası' },
  detailPhoto: { image: photoCorner, alt: 'Köşk’te söz ve nişan için hazırlanmış fotoğraf köşesi' },
  sections: [
    { heading: 'Yüzük merasimi ve aile fotoğrafları', text: 'Aile masalarının merasim alanına yakın olmasını istiyorsanız bunu salon ziyaretinde konuşalım. Fotoğraf köşesiyle misafirlerin giriş ve oturma düzenini birlikte değerlendirebiliriz.' },
    { heading: 'Nişan veya söz teklifi', text: 'Formda söz ya da nişan planladığınızı, tahmini davetli sayısını ve tarihi belirtin. Süsleme ve ikram tercihlerinizi de not düşebilirsiniz.' },
  ],
  serviceAnchor: 'nisan',
  lastModified: '2026-12-07',
};
