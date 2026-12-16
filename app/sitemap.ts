import type { MetadataRoute } from 'next';
import { landingPages } from '@/lib/landing-pages';
import { siteUrl } from '@/lib/venue-details';

const pages = ['/', '/hizmetler', '/galeri', '/salon', '/rehber', '/hakkimizda', '/sss', '/referanslar', '/iletisim', '/ulasim', '/cerez-politikasi'];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((path) => ({ url: `${siteUrl}${path}` })),
    ...landingPages.map(({ slug, lastModified }) => ({
      url: `${siteUrl}/${slug}`,
      lastModified,
    })),
  ];
}
