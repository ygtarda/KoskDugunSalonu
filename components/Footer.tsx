'use client';

import { PrivacyButton } from './Privacy';
import React from 'react';
import { venueAddress, venueDirectionsUrl, venueInstagram } from '@/lib/venue-details';
import HalftoneWordmarkFooter, {
  FooterColumn,
} from '@/components/ui/halftone-wordmark-footer';

const KOSK_FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Köşk’ü keşfedin',
    links: [
      { label: 'Salon mimarisi', href: '/salon' },
      { label: 'Fotoğraf galerisi', href: '/galeri' },
      { label: 'Davet hizmetleri', href: '/hizmetler' },
      { label: 'Hakkımızda', href: '/hakkimizda' },
      { label: 'Misafir yorumları', href: '/referanslar' },
    ],
  },
  {
    title: 'Davetler ve rehber',
    links: [
      { label: 'Düğün', href: '/hizmetler#dugun' },
      { label: 'Kına gecesi', href: '/hizmetler#kina' },
      { label: 'Nişan ve söz', href: '/hizmetler#nisan' },
      { label: 'Düğün planlama rehberi', href: '/rehber' },
      { label: 'Sıkça sorulan sorular', href: '/sss' },
    ],
  },
  {
    title: 'İletişim ve adres',
    links: [
      { label: '0538 296 90 79', href: 'tel:+905382969079', pinOnMobile: true },
      { label: 'WhatsApp', href: 'https://wa.me/905382969079' },
      { label: 'Instagram', href: venueInstagram },
      { label: 'Randevu ve teklif', href: '/iletisim' },
      { label: 'Misafir ulaşım kartı ↗', href: '/ulasim', pinOnMobile: true, wideOnMobile: true },
      { label: 'Kişisel veri aydınlatma metni', href: '/gizlilik' },
      { label: venueAddress, href: venueDirectionsUrl, wideOnMobile: true, pinOnMobile: true },
    ],
  },
];

export default function Footer() {
  return (
    <HalftoneWordmarkFooter
      wordmark="KÖŞK"
      label="Köşk Düğün Salonu"
      meta="1.000 Kişilik Kolonsuz Kapalı Balo Salonu · Polatlı / Ankara"
      columns={KOSK_FOOTER_COLUMNS}
      collapseMobileColumns
      backToTop={true}
      backToTopLabel="Yukarı çık ↑"
      copyright={<>© 2026 Köşk Düğün Salonu Polatlı. Tüm Hakları Saklıdır. · <PrivacyButton /></>}
      preset="kosk"
      palette={{
        background: '#1A1716',
        ink: '#EFECE6',
        warm: '#B8956E',
      }}
      dotGap={6.5}
      radius={84}
      crop={0.10}
      grain={0.35}
      fontWeight={800}
      height="560px"
      className="site-minimal-footer"
    />
  );
}
