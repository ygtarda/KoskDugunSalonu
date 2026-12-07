import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/og';
import type { LandingPageData } from './types';
import { dugunPage } from './dugun';
import { nisanPage } from './nisan';
import { kinaPage } from './kina';
import { sunnetPage } from './sunnet';
import { mezuniyetPage } from './mezuniyet';
import { kurumsalPage } from './kurumsal';

export const landingPages: LandingPageData[] = [
  dugunPage,
  nisanPage,
  kinaPage,
  sunnetPage,
  mezuniyetPage,
  kurumsalPage,
];

export function getLandingPage(slug: string): LandingPageData | undefined {
  return landingPages.find((p) => p.slug === slug);
}

export function buildLandingMetadata(page: LandingPageData): Metadata {
  const brand = page.serviceAnchor === 'dugun' ? 'Köşk Düğün Salonu' : 'Köşk';
  return buildPageMetadata({
    title: `${page.title} · ${brand}`,
    description: page.description,
    canonicalPath: `/${page.slug}`,
    ogTitle: page.title,
    ogSubtitle: page.description,
    ogTag: 'Köşk Düğün Salonu',
  });

}
