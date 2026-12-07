import type { StaticImageData } from 'next/image';

export interface LandingPageData {
  slug: string;
  title: string;
  heading?: string;
  description: string;
  lead: string;
  hero: { image: StaticImageData; alt: string };
  detailPhoto: { image: StaticImageData; alt: string };
  sections: { heading: string; text: string }[];
  serviceAnchor: 'dugun' | 'kina' | 'nisan' | 'sunnet' | 'mezuniyet' | 'kurumsal';
  lastModified: string;
}
