import type { Metadata } from 'next';
import Breadcrumb from '@/components/Breadcrumb';
import ReferanslarClient from './ReferanslarClient';

import { buildPageMetadata } from '@/lib/og';

export const metadata: Metadata = buildPageMetadata({
  title: "Misafir Yorumları ve Davetler · Köşk Polatlı",
  description: "Köşk Düğün Salonu’ndaki davetleri inceleyin ve Polatlı’daki salonun Google Haritalar yorumlarına ulaşın.",
  canonicalPath: '/referanslar',
  keywords: [
    'Polatlı düğün salonu yorumları',
    'Köşk düğün salonu referanslar',
    'Polatlı düğün tavsiyeleri',
    'Google haritalar Polatlı düğün salonu',
    'Köşk düğün salonu çift deneyimleri',
  ],
  ogTitle: 'Referanslar & Misafir Yorumları',
  ogSubtitle: 'Google Haritalar’daki misafir yorumları',
  ogTag: 'MİSAFİR YORUMLARI',
});

export default function ReferanslarPage() {
  return (
    <>
      <Breadcrumb items={[{ label: 'Misafir Yorumları & Referanslar' }]} />
      <ReferanslarClient />
    </>
  );
}
