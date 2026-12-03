import type { Metadata } from 'next';
import type { GalleryItem } from '@/components/GalleryLightbox';
import GalleryViewManager from '@/components/GalleryViewManager';
import type { Slide } from '@/components/ui/polaroid-line-carousel';
import { buildPageMetadata } from '@/lib/og';

import anaBaloSalonuGenelPerspektifPhoto from '@/public/images/venue/kosk-ana-balo-salonu-genel-perspektif.webp';
import anaSalonKusursuzSimetriPhoto from '@/public/images/venue/kosk-ana-salon-kusursuz-simetri.webp';
import baloSalonuPanoramikOturmaDuzeniPhoto from '@/public/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp';
import salonGenelYerlesimVeFerahMimariPhoto from '@/public/images/venue/kosk-salon-genel-yerlesim-ve-ferah-mimari.webp';
import salonOturmaPlaniVeIsikAmbiyasiPhoto from '@/public/images/venue/kosk-salon-oturma-plani-ve-isik-ambiyasi.webp';
import tiffanySandalyelerVeGenisDansPistiPhoto from '@/public/images/venue/kosk-tiffany-sandalyeler-ve-genis-dans-pisti.webp';
import orkestraSahnesiVeDansPistiPhoto from '@/public/images/venue/kosk-orkestra-sahnesi-ve-dans-pisti.webp';
import devProjeksiyonVeSahneDuzeniPhoto from '@/public/images/venue/kosk-dev-projeksiyon-ve-sahne-duzeni.webp';
import sahneMorIsikGosterisiPhoto from '@/public/images/venue/kosk-sahne-mor-isik-gosterisi.webp';
import sahneTurkuazLedAmbiyansPhoto from '@/public/images/venue/kosk-sahne-turkuaz-led-ambiyans.webp';
import sahneAmberSicakIsikSovPhoto from '@/public/images/venue/kosk-sahne-amber-sicak-isik-sov.webp';
import sahneKirmiziIsikVeEfektlerPhoto from '@/public/images/venue/kosk-sahne-kirmizi-isik-ve-efektler.webp';
import sahneCokRenkliRobotIsikDemetleriPhoto from '@/public/images/venue/kosk-sahne-cok-renkli-robot-isik-demetleri.webp';
import sahneYesilVeMaviIsikArmonisiPhoto from '@/public/images/venue/kosk-sahne-yesil-ve-mavi-isik-armonisi.webp';
import sahneBeyazIsikVeCicekTavaniPhoto from '@/public/images/venue/kosk-sahne-beyaz-isik-ve-cicek-tavani.webp';
import ilkDansSisBulutuPhoto from '@/public/images/venue/kosk-ilk-dans-sis-bulutu.webp';
import dansPistiSpotIsikSovPhoto from '@/public/images/venue/kosk-dans-pisti-spot-isik-sov.webp';
import renkliDansPistiIsikYansimasiPhoto from '@/public/images/venue/kosk-renkli-dans-pisti-isik-yansimasi.webp';
import gelinDamatNikahTahtiMasasiPhoto from '@/public/images/venue/kosk-gelin-damat-nikah-tahti-masasi.webp';
import nikahKursusuVeDansPistiAcisiPhoto from '@/public/images/venue/kosk-nikah-kursusu-ve-dans-pisti-acisi.webp';
import nisanSozOzelKonseptAynasiPhoto from '@/public/images/venue/kosk-nisan-soz-ozel-konsept-aynasi.webp';
import sozNisanFotografKosesiPhoto from '@/public/images/venue/kosk-soz-nisan-fotograf-kosesi.webp';
import karsilamaPanosuSovaleDekoruPhoto from '@/public/images/venue/kosk-karsilama-panosu-sovale-dekoru.webp';
import ziyafetMasalariVeOrkestraGorunumuPhoto from '@/public/images/venue/kosk-ziyafet-masalari-ve-orkestra-gorunumu.webp';
import masaDuzeniGoldVazoSamdanPhoto from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';

export const metadata: Metadata = buildPageMetadata({
  title: 'Fotoğraf Galerisi | Polatlı Köşk Kapalı Düğün Salonu',
  description:
    'Köşk Düğün Salonu’nun 1.000 kişilik kolonsuz kapalı salonu, ferah masa düzeni, sahne ışıklandırması ve gelin hazırlık odasından fotoğrafları inceleyin.',
  canonicalPath: '/galeri',
  keywords: [
    'Polatlı düğün salonu fotoğrafları',
    'Köşk düğün salonu galeri',
    'Polatlı kapalı salon görselleri',
    'gelin odası ve dans pisti Polatlı',
    'Polatlı kına gecesi fotoğrafları',
  ],
  ogTitle: 'Fotoğraf & Video Galerisi',
  ogSubtitle: 'Salon Mimarisi, Masa Dekorasyonu, Işık Gösterileri ve Gerçek Davet Kareleri',
  ogTag: 'GÖRSEL TUR & DETAYLAR',
});


const galleryItems: GalleryItem[] = [
  // 1. Kapalı Salon & Mimari
  {
    id: 'ana-salon-genel-perspektif',
    category: 'salon',
    categoryName: 'Kapalı Salon & Mimari',
    title: '1.000 Kişilik Düğün Salonu Panoramik Bakış',
    description: '1.200 m² kolonsuz ferah salon yapısı, kristal avizeler ve geniş dans pistini merkezine alan görkemli mimari yerleşim.',
    src: '/images/venue/kosk-ana-balo-salonu-genel-perspektif.webp',
    blurDataURL: anaBaloSalonuGenelPerspektifPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'ana-salon-kusursuz-simetri',
    category: 'salon',
    categoryName: 'Kapalı Salon & Mimari',
    title: 'Mimari Simetri ve Yüksek Tavan Ferahlığı',
    description: '6.5 metre tavan yüksekliği, sarkıt çiçek detayları ve her masadan sahneyi kesintisiz gören geniş görüş koridoru.',
    src: '/images/venue/kosk-ana-salon-kusursuz-simetri.webp',
    blurDataURL: anaSalonKusursuzSimetriPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'balo-salonu-panoramik-oturma-duzeni',
    category: 'salon',
    categoryName: 'Kapalı Salon & Mimari',
    title: 'Panoramik Salon Düzeni ve Rahat Masalar',
    description: 'Şık sandalyeler ve zarif örtülü masalar ile konforlu ve ferah davetli yerleşimi.',
    src: '/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp',
    blurDataURL: baloSalonuPanoramikOturmaDuzeniPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'salon-genel-yerlesim-ve-ferah-mimari',
    category: 'salon',
    categoryName: 'Kapalı Salon & Mimari',
    title: 'Geniş İç Hacim ve Kolonsuz Ferah Salon',
    description: 'Hiçbir kolonun görüşü engellemediği, her masadan sahne ve dans pistinin rahatça izlendiği ferah salon düzeni.',
    src: '/images/venue/kosk-salon-genel-yerlesim-ve-ferah-mimari.webp',
    blurDataURL: salonGenelYerlesimVeFerahMimariPhoto.blurDataURL,
    aspectRatio: '9/16',
    dimensions: '1440 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'salon-oturma-plani-ve-isik-ambiyasi',
    category: 'salon',
    categoryName: 'Kapalı Salon & Mimari',
    title: 'Yan Kanat Yerleşimi ve Loş Ambiyans Işıkları',
    description: 'Çevre duvar aplikleri ve tavan aydınlatmalarıyla dengelenen zarif davet atmosferi.',
    src: '/images/venue/kosk-salon-oturma-plani-ve-isik-ambiyasi.webp',
    blurDataURL: salonOturmaPlaniVeIsikAmbiyasiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'tiffany-sandalyeler-ve-genis-dans-pisti',
    category: 'salon',
    categoryName: 'Kapalı Salon & Mimari',
    title: 'Tiffany Sandalye Sıraları ve Dans Pisti',
    description: 'Davetlilerin rahat hareket edebileceği geniş geçiş koridorları ve mermer dans pisti geçişi.',
    src: '/images/venue/kosk-tiffany-sandalyeler-ve-genis-dans-pisti.webp',
    blurDataURL: tiffanySandalyelerVeGenisDansPistiPhoto.blurDataURL,
    aspectRatio: '9/16',
    dimensions: '1440 × 2560 HD',
    isPortrait: true,
  },

  // 2. Sahne, Ses & Işık Şovları
  {
    id: 'orkestra-sahnesi-ve-dans-pisti',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Canlı Orkestra Sahnesi ve Sahne Işıklandırması',
    description: 'Geniş orkestra podyumu, renkli sahne ışıkları ve tavandaki mor salkım çiçek tentesi.',
    src: '/images/venue/kosk-orkestra-sahnesi-ve-dans-pisti.webp',
    blurDataURL: orkestraSahnesiVeDansPistiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'dev-projeksiyon-ve-sahne-duzeni',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Dev Projeksiyon Ekranı ve Sahne Rejisi',
    description: 'Düğün videosu, canlı yayın ve kurumsal sunumlar için sahne arkasında yüksek çözünürlüklü dev yansıtma ekranı.',
    src: '/images/venue/kosk-dev-projeksiyon-ve-sahne-duzeni.webp',
    blurDataURL: devProjeksiyonVeSahneDuzeniPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'sahne-mor-isik-gosterisi',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Kına ve Gece Kutlamaları İçin Mor Işık Ambiyansı',
    description: 'Derin mor ve menekşe tonlarında güçlü LED aydınlatma ile kına merasimlerine özel mistik atmosfer.',
    src: '/images/venue/kosk-sahne-mor-isik-gosterisi.webp',
    blurDataURL: sahneMorIsikGosterisiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'sahne-turkuaz-led-ambiyans',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Turkuaz & Camgöbeği Sahne LED Efekti',
    description: 'Canlı dans ve hareketli müzik performanslarında sahneyi aydınlatan ferahlatıcı turkuaz robot ışıklar.',
    src: '/images/venue/kosk-sahne-turkuaz-led-ambiyans.webp',
    blurDataURL: sahneTurkuazLedAmbiyansPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'sahne-amber-sicak-isik-sov',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Sıcak Amber & Altın Işık Şovu',
    description: 'Yemek ve karşılama esnasında göz yormayan, salona altın sarısı sıcaklık katan özel amber tonlaması.',
    src: '/images/venue/kosk-sahne-amber-sicak-isik-sov.webp',
    blurDataURL: sahneAmberSicakIsikSovPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'sahne-kirmizi-isik-ve-efektler',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Dramatik Kırmızı Işık ve Pasta Kesim Efekti',
    description: 'Pasta seremonisi ve coşkulu kutlama anlarında sahneye dinamizm katan güçlü kırmızı ışık hüzmeleri.',
    src: '/images/venue/kosk-sahne-kirmizi-isik-ve-efektler.webp',
    blurDataURL: sahneKirmiziIsikVeEfektlerPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'sahne-cok-renkli-robot-isik-demetleri',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Çok Renkli Bilgisayarlı Hareketli Robot Işıklar',
    description: 'Orkestranın temposuna göre senkronize hareket eden çok renkli ışık demetleri ve parti coşkusu.',
    src: '/images/venue/kosk-sahne-cok-renkli-robot-isik-demetleri.webp',
    blurDataURL: sahneCokRenkliRobotIsikDemetleriPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'sahne-yesil-ve-mavi-isik-armonisi',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Zümrüt Yeşili ve Gece Mavisi Işık Armonisi',
    description: 'Halk oyunları ve özel şovlar için programlanan tematik renk geçişleri ve sahne aydınlatması.',
    src: '/images/venue/kosk-sahne-yesil-ve-mavi-isik-armonisi.webp',
    blurDataURL: sahneYesilVeMaviIsikArmonisiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'sahne-beyaz-isik-ve-cicek-tavani',
    category: 'sahne',
    categoryName: 'Sahne & Işık Şovları',
    title: 'Doğal Günışığı Beyazı ve Çiçekli Tavan Mimarisi',
    description: 'Fotoğraf ve video çekimlerinde yüzleri pürüzsüz gösteren yüksek CRI değerine sahip doğal beyaz aydınlatma.',
    src: '/images/venue/kosk-sahne-beyaz-isik-ve-cicek-tavani.webp',
    blurDataURL: sahneBeyazIsikVeCicekTavaniPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },

  // 3. İlk Dans & Özel Anlar
  {
    id: 'ilk-dans-sis-bulutu',
    category: 'dans',
    categoryName: 'İlk Dans & Özel Anlar',
    title: 'Bulutlar Üzerinde Masalsı İlk Dans',
    description: 'Ağır kuru buz dumanı teknolojisiyle zemine yayılan sis bulutu üzerinde büyülü ve romantik ilk dans anı.',
    src: '/images/venue/kosk-ilk-dans-sis-bulutu.webp',
    blurDataURL: ilkDansSisBulutuPhoto.blurDataURL,
    aspectRatio: '9/16',
    dimensions: '1170 × 2080 HD',
    isPortrait: true,
  },
  {
    id: 'dans-pisti-spot-isik-sov',
    category: 'dans',
    categoryName: 'İlk Dans & Özel Anlar',
    title: 'Dans Pisti Takip Spotu & Tavan Çiçek Çemberi',
    description: 'Çiftimizin merkezde olduğu anları aydınlatan güçlü takip spotu ve tavandaki mor çiçek halkası.',
    src: '/images/venue/kosk-dans-pisti-spot-isik-sov.webp',
    blurDataURL: dansPistiSpotIsikSovPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'renkli-dans-pisti-isik-yansimasi',
    category: 'dans',
    categoryName: 'İlk Dans & Özel Anlar',
    title: 'Pist Üzerinde Hareketli Renk Yansımaları',
    description: 'Özel cilalı mermer pist üzerinde dans ederken oluşan canlı robot ışık kırılmaları ve görsel şölen.',
    src: '/images/venue/kosk-renkli-dans-pisti-isik-yansimasi.webp',
    blurDataURL: renkliDansPistiIsikYansimasiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },

  // 4. Nişan, Nikah & Karşılama
  {
    id: 'gelin-damat-nikah-tahti-masasi',
    category: 'ozel',
    categoryName: 'Nişan, Nikah & Karşılama',
    title: 'Gelin & Damat Nikah Kürsüsü ve Özel Taht',
    description: 'Altın varak kaplama oymalı taht sandalyeleri, piliseli arka fon panelleri ve dikey amber LED hatları.',
    src: '/images/venue/kosk-gelin-damat-nikah-tahti-masasi.webp',
    blurDataURL: gelinDamatNikahTahtiMasasiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'nikah-kursusu-ve-dans-pisti-acisi',
    category: 'ozel',
    categoryName: 'Nişan, Nikah & Karşılama',
    title: 'Nikah Platformu ve Pistten Çapraz Bakış',
    description: 'Nikah töreninin tüm salon davetlileri tarafından net biçimde izlenebildiği yükseltilmiş platform konumu.',
    src: '/images/venue/kosk-nikah-kursusu-ve-dans-pisti-acisi.webp',
    blurDataURL: nikahKursusuVeDansPistiAcisiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'nisan-soz-ozel-konsept-aynasi',
    category: 'ozel',
    categoryName: 'Nişan, Nikah & Karşılama',
    title: 'Özel Nişan & Söz Konsept Aynası ve Şamdanlar',
    description: 'Barok altın oymalı ayna, beş kollu kristal mumluklar ve taze çiçek buketleri ile bezenmiş karşılama kaidesi.',
    src: '/images/venue/kosk-nisan-soz-ozel-konsept-aynasi.webp',
    blurDataURL: nisanSozOzelKonseptAynasiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'soz-nisan-fotograf-kosesi',
    category: 'ozel',
    categoryName: 'Nişan, Nikah & Karşılama',
    title: 'Söz & Nişan Hatıra Fotoğraf Köşesi',
    description: 'Zümrüt yeşili kadife istiridye koltuklar, dairesel çiçek arkalığı ve çiftlere özel fotoğraf çekim alanı.',
    src: '/images/venue/kosk-soz-nisan-fotograf-kosesi.webp',
    blurDataURL: sozNisanFotografKosesiPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },

  // 5. Masa Düzeni & Detaylar
  {
    id: 'karsilama-panosu-sovale-dekoru',
    category: 'masa',
    categoryName: 'Masa Düzeni & Detaylar',
    title: 'Giriş Şövalesi & Kişiselleştirilmiş Karşılama',
    description: 'Doğal ahşap şövale üzerinde davetlileri karşılayan altın aynalı Hoş Geldiniz panosu ve gül salkımları.',
    src: '/images/venue/kosk-karsilama-panosu-sovale-dekoru.webp',
    blurDataURL: karsilamaPanosuSovaleDekoruPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'ziyafet-masalari-ve-orkestra-gorunumu',
    category: 'masa',
    categoryName: 'Masa Düzeni & Detaylar',
    title: 'Gümüş Vazo Çiçek Tasarımları & Ziyafet Düzeni',
    description: 'Masalarda yüksek gümüş trompet vazolar, beyaz gül aranjmanları ve sahneye bakan ferah banket masaları.',
    src: '/images/venue/kosk-ziyafet-masalari-ve-orkestra-gorunumu.webp',
    blurDataURL: ziyafetMasalariVeOrkestraGorunumuPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
  {
    id: 'masa-duzeni-gold-vazo-samdan',
    category: 'masa',
    categoryName: 'Masa Düzeni & Detaylar',
    title: 'Gold Detaylı Vazo ve Zarif Masa Aksesuarları',
    description: 'Zarif masa örtüleri üzerinde yüksek altın şamdan-vazo, pudra tonlarında gül çiçekleri ve kaliteli servis takımları.',
    src: '/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp',
    blurDataURL: masaDuzeniGoldVazoSamdanPhoto.blurDataURL,
    aspectRatio: '3/4',
    dimensions: '1920 × 2560 HD',
    isPortrait: true,
  },
];

const imageGallerySchema = {
  '@context': 'https://schema.org',
  '@type': 'ImageGallery',
  name: 'Köşk Düğün Salonu Fotoğraf Galerisi',
  description: '1.000 kişilik ferah kapalı düğün salonu, gelin odası, ışık ve salon fotoğrafları.',
  url: 'https://koskdugunsalonu.com/galeri',
  image: galleryItems.slice(0, 10).map((item) => ({
    '@type': 'ImageObject',
    name: item.title,
    description: item.description,
    contentUrl: `https://koskdugunsalonu.com${item.src}`,
  })),
};

const venueSlides: Slide[] = [
  {
    image: '/images/venue/kosk-ana-balo-salonu-genel-perspektif.webp',
    title: '1.000 Kişilik Balo Salonu',
    caption: '1.200 m² kolonsuz geniş alan, kristal avizeler ve kesintisiz görüş ferahlığı.',
    alt: 'Köşk Düğün Salonu 1.000 Kişilik Kolonsuz Kapalı Balo Salonu',
    objectPosition: 'center 40%',
  },
  {
    image: '/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp',
    title: 'Panoramik Salon Düzeni',
    caption: 'Şık sandalyeler ve zarif örtülü masalar ile konforlu ve ferah davetli yerleşimi.',
    alt: 'Köşk Düğün Salonu Panoramik Salon Düzeni ve Rahat Masalar',
    objectPosition: 'center 45%',
  },
  {
    image: '/images/venue/kosk-ilk-dans-sis-bulutu.webp',
    title: 'Romantik İlk Dans',
    caption: 'Zemine yayılan ağır sis bulutu ve takip spotları altında büyülü ilk dans anı.',
    alt: 'Köşk Düğün Salonu Sis Bulutu Üzerinde Romantik İlk Dans',
    objectPosition: 'center 35%',
  },
  {
    image: '/images/venue/kosk-karsilama-panosu-sovale-dekoru.webp',
    title: 'Giriş Şövalesi & Karşılama',
    caption: 'Doğal ahşap şövale üzerinde davetlileri karşılayan altın aynalı Hoş Geldiniz panosu ve gül salkımları.',
    alt: 'Köşk Düğün Salonu Giriş Şövalesi ve Kişiselleştirilmiş Karşılama Aynası',
    objectPosition: 'center 35%',
  },
  {
    image: '/images/venue/kosk-gelin-damat-nikah-tahti-masasi.webp',
    title: 'Nikah Tahtı & Sahne',
    caption: 'Çiftimize özel hazırlanan zarif arka fon ve çiçek kemeriyle nikah töreni alanı.',
    alt: 'Köşk Düğün Salonu Nikah Masası ve Taht Alanı',
    objectPosition: 'center 40%',
  },
  {
    image: '/images/venue/kosk-soz-nisan-fotograf-kosesi.webp',
    title: 'Söz & Nişan Hatıra Köşesi',
    caption: 'Zümrüt yeşili kadife istiridye koltuklar, dairesel çiçek arkalığı ve çiftlere özel fotoğraf çekim alanı.',
    alt: 'Köşk Düğün Salonu Söz ve Nişan Hatıra Fotoğraf Köşesi',
    objectPosition: 'center 40%',
  },
  {
    image: '/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp',
    title: 'Gold Detaylı Masa Aksesuarları',
    caption: 'Zarif masa örtüleri üzerinde yüksek altın şamdan-vazo, pudra tonlarında gül çiçekleri ve kaliteli servis takımları.',
    alt: 'Köşk Düğün Salonu Gold Detaylı Vazo ve Zarif Masa Aksesuarları',
    objectPosition: 'center 35%',
  },
  {
    image: '/images/venue/kosk-ziyafet-masalari-ve-orkestra-gorunumu.webp',
    title: 'Zarif Ziyafet Masaları',
    caption: 'Sıcak amber ışıklar, şık vazo süslemeleri ve rahat geçiş koridorları.',
    alt: 'Köşk Düğün Salonu Ziyafet Masaları ve Oturma Planı',
    objectPosition: 'center 45%',
  },
  {
    image: '/images/venue/kosk-sahne-mor-isik-gosterisi.webp',
    title: 'Kına Gecesi Ambiyansı',
    caption: 'Mistik mor LED aydınlatmalar ve kadife kına tahtıyla unutulmaz merasimler.',
    alt: 'Köşk Düğün Salonu Kına Gecesi Mor Işık Sahnesi',
    objectPosition: 'center 40%',
  },
  {
    image: '/images/venue/kosk-dans-pisti-spot-isik-sov.webp',
    title: 'Geniş Dans Pisti',
    caption: 'Tüm misafirlerin rahatça oynayıp dans edebileceği geniş mermer pist.',
    alt: 'Köşk Düğün Salonu Dans Pisti Takip Spotu',
    objectPosition: 'center 40%',
  },
  {
    image: '/images/venue/kosk-orkestra-sahnesi-ve-dans-pisti.webp',
    title: 'Canlı Orkestra & Akustik',
    caption: 'Profesyonel ses ve sahne sistemiyle davetinize eşlik eden zengin müzik ziyafeti.',
    alt: 'Köşk Düğün Salonu Canlı Orkestra ve Sahne Düzeni',
    objectPosition: 'center 45%',
  },
  {
    image: '/images/venue/kosk-nisan-soz-ozel-konsept-aynasi.webp',
    title: 'Nişan & Söz Konsepti',
    caption: 'Barok ayna dekorasyonu ve zarif çiçek aranjmanlarıyla özel fotoğraf köşesi.',
    alt: 'Köşk Düğün Salonu Nişan ve Söz Özel Konsept Aynası',
    objectPosition: 'center 35%',
  },
  {
    image: '/images/venue/kosk-ana-salon-kusursuz-simetri.webp',
    title: 'Yüksek Tavan Ferahlığı',
    caption: '6.5 metre tavan yüksekliği ve güçlü havalandırmayla havadar atmosfer.',
    alt: 'Köşk Düğün Salonu Yüksek Tavan ve Kolonsuz Salon Simetrisi',
    objectPosition: 'center 40%',
  },
  {
    image: '/images/venue/kosk-sahne-amber-sicak-isik-sov.webp',
    title: 'Sıcak Amber Işıklandırma',
    caption: 'Yemek ve karşılama boyunca göz yormayan, samimi ve asil salon atmosferi.',
    alt: 'Köşk Düğün Salonu Sahne Amber Sıcak Işık Şovu',
    objectPosition: 'center 40%',
  },
  {
    image: '/images/venue/kosk-salon-genel-yerlesim-ve-ferah-mimari.webp',
    title: 'Kolonsuz Ferah Mimari',
    caption: 'Hiçbir kolonun görüşü engellemediği, her masadan sahne ve dans pistinin rahatça izlendiği salon düzeni.',
    alt: 'Köşk Düğün Salonu Kolonsuz Ferah Salon Mimarisi',
    objectPosition: 'center 35%',
  },
  {
    image: '/images/venue/kosk-tiffany-sandalyeler-ve-genis-dans-pisti.webp',
    title: 'Tiffany Sandalye Sıraları',
    caption: 'Davetlilerin rahat hareket edebileceği geniş geçiş koridorları ve mermer dans pisti geçişi.',
    alt: 'Köşk Düğün Salonu Tiffany Sandalyeler ve Dans Pisti',
    objectPosition: 'center 45%',
  },
];

export default function GaleriPage() {
  return (
    <div>
      {/* Schema.org ImageGallery Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageGallerySchema) }}
      />

      {/* Modern & Klasik Galeri Görünüm Yöneticisi */}
      <GalleryViewManager
        galleryItems={galleryItems}
        venueSlides={venueSlides}
      />
    </div>
  );
}
