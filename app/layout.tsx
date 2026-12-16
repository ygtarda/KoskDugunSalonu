import NetworkNotice from '@/components/NetworkNotice';
import VisitMemory from '@/components/VisitMemory';
import React from 'react';
import type { Metadata, Viewport } from 'next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF8F5' },
    { media: '(prefers-color-scheme: dark)', color: '#131110' },
  ],
};
import { Fraunces, DM_Sans, Cinzel } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import { PrivacyProvider } from '@/components/Privacy';
import ScrollRevealProvider from '@/components/ScrollRevealProvider';
import Footer from '@/components/Footer';
import FloatingContactBar from '@/components/FloatingContactBar';
import { siteUrl, venueInstagram, venueLocationUrl, venueName, venuePostalAddress, venueSchemaId, venueTelephone } from '@/lib/venue-details';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--next-font-serif',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--next-font-sans',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--next-font-royal',
  preload: false,
  display: 'swap',
});

const homeTitle = "Köşk Düğün Salonu · Polatlı, Ankara";
const homeDescription = "Ankara Polatlı’da 1.000 kişilik kolonsuz kapalı salonu keşfedin. Düğün, nişan ve diğer davetler için Köşk’e ulaşın.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: homeTitle,
    template: '%s | Köşk Düğün Salonu Polatlı',
  },
  description: homeDescription,
  alternates: {
    canonical: '/',
  },
  keywords: [
    'Polatlı düğün salonu',
    'Ankara Polatlı düğün salonu',
    'Polatlı 1.000 kişilik düğün salonu',
    'Polatlı kına salonu',
    'Polatlı nişan mekanları',
    'Polatlı kapalı düğün salonu',
    'Köşk düğün salonu Polatlı',
  ],
  authors: [{ name: 'Köşk Düğün Salonu' }],
  creator: 'Köşk Düğün Salonu',
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: `${siteUrl}/`,
    siteName: 'Köşk Düğün Salonu Polatlı',
    title: homeTitle,
    description: homeDescription,
    images: [
      {
        url: '/api/og?title=K%C3%B6%C5%9Fk%20D%C3%BC%C4%9F%C3%BCn%20Salonu&subtitle=Polatl%C4%B1%20Ankara%27da%201.000%20Ki%C5%9Filik%20Kapal%C4%B1%20D%C3%BC%C4%9F%C3%BCn%20Salonu&tag=ANKARA%20%C2%B7%20POLATLI',
        width: 1200,
        height: 630,
        alt: 'Köşk Düğün Salonu Polatlı Kapalı Düğün Salonu',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: homeTitle,
    description: homeDescription,
    images: [
      '/api/og?title=K%C3%B6%C5%9Fk%20D%C3%BC%C4%9F%C3%BCn%20Salonu&subtitle=Polatl%C4%B1%20Ankara%27da%201.000%20Ki%C5%9Filik%20Kapal%C4%B1%20D%C3%BC%C4%9F%C3%BCn%20Salonu&tag=ANKARA%20%C2%B7%20POLATLI',
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
};

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': ['EventVenue', 'LocalBusiness'],
  '@id': venueSchemaId,
  name: venueName,
  description: homeDescription,
  url: `${siteUrl}/`,
  telephone: venueTelephone,
  sameAs: [venueInstagram],
  areaServed: { '@type': 'AdministrativeArea', name: 'Polatlı, Ankara' },
  hasMap: venueLocationUrl,
  logo: `${siteUrl}/kosk_logo.jpg`,
  image: [
    `${siteUrl}/images/polatli-kapali-dugun-salonu-ana-salon.webp`,
    `${siteUrl}/images/polatli-dugun-salonu-sahne-ve-isik.webp`,
  ],
  address: { '@type': 'PostalAddress', ...venuePostalAddress },
  maximumAttendeeCapacity: 1000,
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Geniş Özel Otopark', value: true },
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Kolonsuz Geniş Kapalı Salon',
      value: true,
    },
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Yüksek Tavan, Klima ve Açılabilir Pencereler',
      value: true,
    },
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Geniş Dans Pisti ve Sahne Işıklandırması',
      value: true,
    },
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Gelin Odası',
      value: true,
    },
    {
      '@type': 'LocationFeatureSpecification',
      name: 'Jeneratör',
      value: true,
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="tr"
      className={`${fraunces.variable} ${dmSans.variable} ${cinzel.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('kosk_theme')==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        {/* Schema.org LocalBusiness Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <a href="#main-content" className="sr-only-skip">
          İçeriğe Atla
        </a>
        <Header />
        <PrivacyProvider>
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
        </PrivacyProvider>
        <VisitMemory />
        <NetworkNotice />
        <ScrollRevealProvider />
        <FloatingContactBar />
      </body>
    </html>
  );
}
