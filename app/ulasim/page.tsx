import GuestDirections from '@/components/GuestDirections';
import { venueName } from '@/lib/venue-details';
import { buildPageMetadata } from '@/lib/og';
export const metadata = buildPageMetadata({
  title: 'Köşk Düğün Salonu Yol Tarifi ve Otopark | Polatlı',
  description: 'Polatlı Köşk Düğün Salonu’na Google veya Apple Haritalar ile yol tarifi alın. Adresi ve davetiye QR kodunu misafirlerinizle paylaşın.',
  canonicalPath: '/ulasim',
  ogTitle: venueName,
  ogSubtitle: 'Yol tarifi, adres ve otopark bilgileri',
  ogTag: 'POLATLI · ANKARA',
});

export default function DirectionsPage() {
  return <GuestDirections standalone />;
}
