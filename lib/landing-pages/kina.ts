import stage from '@/public/images/venue/kosk-sahne-mor-isik-gosterisi.webp';
import danceFloor from '@/public/images/venue/kosk-renkli-dans-pisti-isik-yansimasi.webp';
import type { LandingPageData } from './types';

export const kinaPage: LandingPageData = {
  slug: 'polatli-kina-gecesi-salonu',
  title: 'Polatlı Kına Gecesi Salonu',
  description: "Polatlı’da kına geceniz için Köşk’ün sahnesini ve dans pistini görün. Merasim, oturma düzeni ve teklif ayrıntılarını görüşün.",
  lead: 'Kına merasimi ve eğlenceyi Köşk’ün kapalı salonunda planlayın. Davetli sayınıza göre merasim alanını ve oturma düzenini birlikte görüşelim.',
  hero: { image: stage, alt: 'Köşk Düğün Salonu’nun mor ışıklarla aydınlatılan sahnesi' },
  detailPhoto: { image: danceFloor, alt: 'Köşk’ün dans pistinde sahne ışıklarının yansımaları' },
  sections: [
    { heading: 'Kına merasimi ve eğlence', text: 'Merasim sırasında misafirlerin görüşünü açık tutmak için sahne, dans pisti ve masaların konumunu önceden görüşelim. Gelin odasını salon ziyaretinizde görebilirsiniz.' },
    { heading: 'Teklif için paylaşabilecekleriniz', text: 'Tarihi, davetli sayısını, merasim akışını ve varsa dışarıdan organizasyon ekibiyle çalışma isteğinizi forma yazın. Sahne kurulumu, müzik ve ikram kapsamını görüşmede netleştirelim.' },
  ],
  serviceAnchor: 'kina',
  lastModified: '2026-12-07',
};
