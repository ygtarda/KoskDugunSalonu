import { venueParking, venueAir, venueGenerator, venueBridalRoom } from '@/lib/venue-details';
import type { LandingPageData } from './types';

export const dugunPage: LandingPageData = {
  slug: 'polatli-dugun-salonu',
  keyword: 'Polatlı düğün salonu',
  metaTitle: 'Polatlı Düğün Salonu | 1.000 Kişilik Kapalı Salon – Köşk',
  metaDescription:
    'Polatlı düğün salonu arayanlar için 1.000 kişilik kolonsuz, yüksek tavanlı, önünde park imkânı olan kapalı salon. Kapasite, hizmet kapsamı, SSS ve keşif randevusu alın.',
  keywords: [
    'Polatlı düğün salonu',
    'Polatlı düğün mekanı',
    'Polatlı kapalı düğün salonu',
    'Polatlı 1000 kişilik düğün salonu',
    'Polatlı düğün salonu fiyatları',
    'Polatlı park imkânı olan düğün salonu',
    'Polatlı düğün salonu önerileri',
  ],
  ogTitle: 'Polatlı Düğün Salonu',
  ogSubtitle: '1.000 kişilik kolonsuz, yüksek tavanlı ve önünde park imkânı olan kapalı düğün salonu',
  ogTag: 'POLATLI DÜĞÜN SALONU',
  breadcrumbLabel: 'Polatlı Düğün Salonu',
  eyebrow: 'Polatlı · Kapalı Düğün Salonu',
  h1: 'Polatlı Düğün Salonu: 1.000 Kişilik Kolonsuz Kapalı Salon',
  lead:
    'Polatlı düğün salonu ararken en çok sorulan üç şey aynıdır: davetlilerimiz sığacak mı, havası rahat olacak mı, arabalarını nereye bırakacaklar? Köşk Düğün Salonu bu üç soruya tek bir yapıda cevap verir: 1.000 kişiye kadar kolonsuz kapalı salon, 6,5 metrelik yüksek tavan ve salon önünde park imkânı.',
  heroImage: '/images/venue/kosk-ana-balo-salonu-genel-perspektif.webp',
  heroAlt: 'Polatlı Köşk Düğün Salonu kolonsuz ana salon genel görünümü',
  gallery: [
    {
      src: '/images/venue/kosk-ilk-dans-sis-bulutu.webp',
      alt: 'Polatlı düğün salonunda ilk dans sırasında sis bulutu efekti',
    },
    {
      src: '/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp',
      alt: 'Köşk Düğün Salonu yuvarlak masa düzeni ve gold vazolu masa süslemesi',
    },
  ],
  facts: [
    { label: 'Kapasite', value: '800 – 1.000 Kişi' },
    { label: 'Salon Tipi', value: 'Kolonsuz Kapalı Salon' },
    { label: 'Tavan Yüksekliği', value: '6,5 Metre' },
    { label: 'Otopark', value: 'Salon Önünde Park İmkânı' },
  ],
  sections: [
    {
      h2: 'Neden Polatlı’da Köşk’ü Seçmelisiniz?',
      paragraphs: [
        'Polatlı’da düğünler genellikle geniş ailelerin, komşuların ve iş çevresinin bir araya geldiği kalabalık organizasyonlardır. Bu ölçekte bir davette salonun mimarisi, menüden ya da süslemeden daha belirleyici olabilir. Kolonların arkasında kalan masalar, dar geçişler ve sıkışık bir dans pisti, davetlilerin gece boyunca hatırlayacağı şeyler arasına girer. Köşk Düğün Salonu’nun tasarımı bu sorunları baştan ortadan kaldırmak üzere kurgulanmıştır.',
        'Salonumuz 1.000 kişilik, kolonsuz ve 6,5 metre tavan yüksekliğine sahip bir kapalı salondur.',
        'Polatlı’da en iyi düğün salonunu seçmek her çift için farklı kriterlere dayanır; biz kriterleri sıralayıp kararı size bırakıyoruz. Kapasite, kolon durumu, havalandırma, elektrik kesintisine karşı güvence, otopark ve gelin odası gibi başlıklar kıyaslamanın en sağlam zemini. Bu başlıkların her birini bu sayfada somut bilgilerle bulabilirsiniz.',
      ],
    },
    {
      h2: 'Kapasite ve Yerleşim Düzeni',
      paragraphs: [
        'Polatlı’da kaç kişilik düğün salonu var sorusunun cevabı mekâna göre değişir; Köşk’te yuvarlak masalı klasik düzenle 800 ile 1.000 kişi arasında davetliyi ferah biçimde ağırlayabiliyoruz. Bu rakam, masaların birbirine yapıştığı bir “maksimum” değil, masalar arasında servis personelinin ve misafirlerin rahat hareket edebileceği aralıklar bırakılmış gerçek bir yerleşim kapasitesidir.',
        'Davetli sayınız daha azsa salon bu kalabalığa göre yeniden düzenlenir; geniş bir salonda az misafir hissini önlemek için oturma planı sahneye ve piste yaklaştırılır. Hangi davetli sayısında nasıl bir plan kurulacağı, keşif randevusunda salonda birlikte netleştirilir. Kalabalık düğünlerde masa planının neden bu kadar önemli olduğunu merak ediyorsanız [Polatlı düğün planlama rehberimizdeki](/rehber) masa düzeni bölümü iyi bir başlangıçtır.',
      ],
      bullets: [
        'Yuvarlak masalarla 800 – 1.000 kişilik klasik düğün düzeni',
        'Masalar arasında servis ve misafir geçişi için geniş aralıklar',
        'Gelin yolu, sahne ve dans pistine kolon engeli olmadan görüş',
        'Davetli sayısına göre yeniden kurgulanabilen oturma planı',
      ],
    },
    {
      h2: 'Hizmet Kapsamı',
      paragraphs: [
        'Davetiniz için sunulan yemek ve ikram seçeneklerini görüşmek üzere bizimle iletişime geçebilirsiniz.',
        venueBridalRoom + ' ' + venueGenerator,
      ],
    },
    {
      h2: 'Otopark ve Ulaşım: Salon Önünde Park İmkânı',
      paragraphs: [
        venueParking,
        'Salonun adresi Gülveren, Kutluhan Sk. No: 2/2, 06960 Polatlı / Ankara’dır. Ulaşım ve konum ayrıntıları için [iletişim sayfamızı](/iletisim) kullanabilirsiniz.',
      ],
    },
    {
      h2: 'Seanslar, Fiyatlandırma Yaklaşımı ve Rezervasyon',
      paragraphs: [
        'Salonda gün iki seansa ayrılır: gündüz seansı 12:00 – 16:00, akşam seansı 19:00 – 23:00. Hangi seansın size uygun olduğuna karar verirken [rehberimizdeki seans karşılaştırmasından](/rehber) yararlanabilirsiniz. Seans ne olursa olsun salon yalnızca sizin davetinize tahsis edilir.',
        'Polatlı düğün salonu fiyatları sorusuna tek bir rakamla cevap vermek yanıltıcı olur, çünkü bütçe davetli sayısına, seçilen menüye, ek hizmetlere ve tarihe göre değişir. Bu yüzden herkese aynı listeyi göstermek yerine, ihtiyaçlarınızı dinleyip size özel net bir teklif hazırlıyoruz. Özellikle ilkbahar, yaz ve sonbahar hafta sonları yoğun olduğundan düğün tarihinizden birkaç ay önce rezervasyon yaptırmanızı öneririz. Tarih netleşince resmi bir sözleşme imzalanır ve kapora alınır.',
      ],
    },
    {
      h2: 'Düğün Salonu Seçerken Sorulması Gerekenler',
      paragraphs: [
        'Hangi salona karar verirseniz verin, görüşme sırasında şu soruları sormanızı öneririz. Cevapları yazılı olarak isteyin; sözleşmeye geçmesini sağlayın.',
      ],
      bullets: [
        'Salonda kolon var mı, tüm masalardan sahne görünüyor mu?',
        'Kalabalık davette havalandırma ve iklimlendirme nasıl çalışıyor?',
        'Salonda jeneratör var mı?',
        'Misafirler nerede park edebilir?',
        'Gelin odası var mı?',
        'Dışarıdan yemek, fotoğraf veya süsleme hizmeti almak için koşulları önceden salonla görüşmek gerekir.',
        'Sözleşmede hangi hizmetler yer alıyor?',
      ],
    },
  ],
  faqs: [
    {
      question: 'Polatlı’da kaç kişilik düğün salonu var, Köşk’ün kapasitesi nedir?',
      answer:
        'Köşk Düğün Salonu’nda yuvarlak masalı klasik düzenle 800 ile 1.000 kişi arasında davetli ferah biçimde ağırlanır. Salon kolonsuz olduğu için tüm masalardan sahne ve dans pistine görüş vardır. Daha az davetli için oturma planı salon oranına göre yeniden düzenlenir.',
    },
    {
      question: 'Polatlı düğün salonu fiyatları nasıl belirleniyor?',
      answer:
        'Fiyat; davetli sayısı, menü tercihi, ek hizmetler ve düğün tarihine göre değişir. Bu nedenle sabit bir liste yerine ihtiyaçlarınıza göre hazırlanmış, kalemleri net bir teklif sunuyoruz. Teklif almak için keşif randevusu oluşturabilir ya da telefonla ulaşabilirsiniz.',
    },
    {
      question: 'Misafirler araçlarını nereye park edebilir?',
      answer:
        venueParking,
    },
    {
      question: 'Düğünden ne kadar önce rezervasyon yaptırmalıyız?',
      answer:
        'Tarih, rezervasyon ve ödeme koşullarını öğrenmek için bizimle iletişime geçebilirsiniz.',
    },
    {
      question: 'Kapalı salonda havalandırma yeterli mi?',
      answer:
        venueAir + ' ' + venueGenerator,
    },
    {
      question: 'Yemek ve pasta seçeneklerini nasıl öğrenebilirim?',
      answer:
        'Davetiniz için sunulan yemek ve ikram seçeneklerini görüşmek üzere bizimle iletişime geçebilirsiniz.',
    },
  ],
  serviceAnchor: 'dugun',
  serviceName: 'düğün daveti',
  related: [
    'polatli-nisan-soz-salonu',
    'polatli-kina-gecesi-salonu',
    'polatli-sunnet-dugunu-salonu',
  ],
  lastModified: '2026-10-17',
};
