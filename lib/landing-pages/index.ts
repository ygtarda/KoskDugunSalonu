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

export function getLandingSummary(page: LandingPageData) {
  const title = page.h1.split(':', 1)[0];
  const event = page.slug === 'polatli-mezuniyet-balosu-mekani' ? 'mezuniyet balosu' : page.serviceName;
  const description = `Polatlı’da ${event} için mekân arıyorsanız Köşk Düğün Salonu’nun 1.000 kişilik, kolonsuz kapalı salonunu inceleyin. Tarih ve davet detayları için salonla iletişime geçin.`;
  return { title, description };
}

export function buildLandingMetadata(page: LandingPageData): Metadata {
  const { title, description } = getLandingSummary(page);
  return buildPageMetadata({
    title,
    description,
    canonicalPath: `/${page.slug}`,
    keywords: [page.keyword],
    ogTitle: title,
    ogSubtitle: 'Köşk Düğün Salonu · Polatlı, Ankara',
    ogTag: 'Salon bilgileri',
  });
}
