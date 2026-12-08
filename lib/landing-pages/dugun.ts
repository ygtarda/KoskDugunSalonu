import panorama from '@/public/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp';
import tableSetup from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';
import type { LandingPageData } from './types';

export const dugunPage: LandingPageData = {
  slug: 'polatli-dugun-salonu',
  title: 'Polatlı Düğün Salonu',
  heading: 'Polatlı’da 1.000 kişilik kolonsuz düğün salonu',
  description: "Polatlı’da 1.000 kişilik kolonsuz kapalı salon, salon önünde park imkânı ve yemekli düğün seçeneği. Köşk’ten tarih ve teklif alın.",
  lead: 'Ankara’nın Polatlı ilçesindeki Köşk Düğün Salonu’nda nikâhı, ilk dansı ve kutlamayı aynı salonda planlayın. Yemekli düğün seçeneği için tarih ve davetli sayınızı paylaşın.',
  hero: { image: panorama, alt: 'Köşk Düğün Salonu’nda sahne, dans pisti ve misafir masalarının panoramik görünümü' },
  detailPhoto: { image: tableSetup, alt: 'Köşk Düğün Salonu’ndaki yuvarlak masalardan birinin davet düzeni' },
  sections: [
    {
      heading: 'Polatlı’da yemekli düğün',
      text: 'Yemekli bir düğün planlıyorsanız bunu teklif talebinizin notuna ekleyin. Yemek hizmetinin kapsamını, servis saatini ve masa yerleşimini davetli sayınızla birlikte görüşelim.',
    },
    {
      heading: 'Düğün salonu teklifini neler belirler?',
      text: 'Teklif için düğün tarihinizi, tercih ettiğiniz gündüz veya akşam seansını, tahmini davetli sayınızı ve yemek hizmeti isteyip istemediğinizi paylaşın. Tarih müsaitliğini ve hizmet kapsamını görüşmede netleştirelim.',
    },
  ],
  serviceAnchor: 'dugun',
  lastModified: '2026-12-07',
};
