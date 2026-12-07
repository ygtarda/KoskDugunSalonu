import stage from '@/public/images/venue/kosk-dev-projeksiyon-ve-sahne-duzeni.webp';
import hall from '@/public/images/venue/kosk-salon-oturma-plani-ve-isik-ambiyasi.webp';
import type { LandingPageData } from './types';

export const kurumsalPage: LandingPageData = {
  slug: 'polatli-kurumsal-davet-salonu',
  title: 'Polatlı Kurumsal Davet Salonu',
  description: "Polatlı’da gala, toplantı ve kurum etkinliği için Köşk’ün sahne ve oturma düzenini inceleyin. Teknik ihtiyaçlarınızla teklif alın.",
  lead: 'Toplantı, gala veya kurum davetinizin sahne ve oturma düzenini programınıza göre planlayın.',
  hero: { image: stage, alt: 'Köşk’ün projeksiyon ekranı ve sahne düzeni' },
  detailPhoto: { image: hall, alt: 'Köşk’te sahneye bakan misafir masalarının görünümü' },
  sections: [
    { heading: 'Sunum ve oturma düzeni', text: 'Konuşmacı sayısını, sahnenin nasıl kullanılacağını ve oturma tercihinizi paylaşın. Projeksiyon ve ses sistemi ihtiyaçlarını program akışı üzerinden görüşelim.' },
    { heading: 'Kurumsal davet teklifi', text: 'Teklif talebine kurum adını, tarihi, program süresini, katılımcı sayısını ve yemek veya ikram tercihini ekleyin.' },
  ],
  serviceAnchor: 'kurumsal',
  lastModified: '2026-12-07',
};
