import hall from '@/public/images/venue/kosk-ziyafet-masalari-ve-orkestra-gorunumu.webp';
import stage from '@/public/images/venue/kosk-sahne-turkuaz-led-ambiyans.webp';
import type { LandingPageData } from './types';

export const mezuniyetPage: LandingPageData = {
  slug: 'polatli-mezuniyet-balosu-mekani',
  title: 'Polatlı Mezuniyet Balosu Mekânı',
  description: "Polatlı’da mezuniyet töreni ve kutlama için Köşk’ün salonunu ve sahnesini inceleyin. Okulunuz için teklif alın.",
  lead: 'Öğrenciler, öğretmenler ve aileler için mezuniyet törenini ve kutlamayı aynı salonda planlayın.',
  hero: { image: hall, alt: 'Köşk’ün davet masaları ve sahnesinin genel görünümü' },
  detailPhoto: { image: stage, alt: 'Köşk’ün turkuaz ışıklarla aydınlatılan sahnesi' },
  sections: [
    { heading: 'Tören ve kutlama akışı', text: 'Konuşma, belge takdimi, grup fotoğrafı ve kutlama için ayıracağınız süreleri önceden belirleyin. Sahneye erişimi ve masa düzenini katılımcı sayısına göre birlikte değerlendirelim.' },
    { heading: 'Okul veya organizatör için teklif', text: 'Okulun veya organizasyon ekibinin adını, tarihi, öğrenci ve misafir sayısını ve varsa ses ya da görüntü ihtiyaçlarını talebinize ekleyin.' },
  ],
  serviceAnchor: 'mezuniyet',
  lastModified: '2026-12-07',
};
