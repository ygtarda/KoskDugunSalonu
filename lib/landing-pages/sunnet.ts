import danceFloor from '@/public/images/venue/kosk-dans-pisti-spot-isik-sov.webp';
import stage from '@/public/images/venue/kosk-orkestra-sahnesi-ve-dans-pisti.webp';
import type { LandingPageData } from './types';

export const sunnetPage: LandingPageData = {
  slug: 'polatli-sunnet-dugunu-salonu',
  title: 'Polatlı Sünnet Düğünü Salonu',
  description: "Köşk’ün Polatlı’daki kapalı salonunda sünnet düğünü planlayın. Merasim, ikram ve davetli düzeni için teklif isteyin.",
  lead: 'Sünnet düğününüzün karşılama, merasim ve eğlence akışını Köşk’ün kolonsuz kapalı salonuna göre planlayın.',
  hero: { image: danceFloor, alt: 'Köşk Düğün Salonu’nda spot ışıklarıyla aydınlatılan dans pisti' },
  detailPhoto: { image: stage, alt: 'Köşk’ün orkestra sahnesi ve dans pisti' },
  sections: [
    { heading: 'Karşılama ve merasim düzeni', text: 'Ailenin girişini, merasimin yapılacağı alanı ve misafir masalarının konumunu salonu gezerken birlikte değerlendirebiliriz. Eğlence bölümünün akışını da bu yerleşime göre konuşalım.' },
    { heading: 'Sünnet düğünü teklifi', text: 'Tarihi, tahmini davetli sayısını, yemek veya ikram tercihinizi ve merasim için özel bir kurulum isteğiniz varsa ayrıntılarını paylaşın.' },
  ],
  serviceAnchor: 'sunnet',
  lastModified: '2026-12-07',
};
