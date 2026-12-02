import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { CalendarCheck, MessageSquare } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';

import { buildPageMetadata } from '@/lib/og';

const Timeline = dynamic(() => import('@/components/ui/timeline'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        minHeight: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-surface-subtle)',
        color: 'var(--color-cashmere)',
        fontSize: '0.95rem',
        letterSpacing: '0.05em',
      }}
    >
      <span>Köşk Düğün Salonu zaman tüneli yükleniyor...</span>
    </div>
  ),
});

export const metadata: Metadata = buildPageMetadata({
  title: 'Hakkımızda | Polatlı Köşk Düğün Salonu Hikayesi ve Felsefesi',
  description:
    'Polatlı’da 1.000 kişilik ferah kapalı düğün salonu vizyonuyla kurulan Köşk Düğün Salonu’nun hikayesi, hizmet ilkeleri ve misafir memnuniyeti odaklı organizasyon felsefesi.',
  canonicalPath: '/hakkimizda',
  keywords: [
    'Köşk Düğün Salonu hakkında',
    'Polatlı düğün salonu hikayesi',
    'Köşk düğün salonu Polatlı',
    'Polatlı düğün mekanı ilkeleri',
  ],
  ogTitle: 'Hakkımızda & Hizmet Felsefemiz',
  ogSubtitle: 'Polatlı’da Ferah Düğün Salonu ve Güler Yüzlü Hizmet Anlayışı',
  ogTag: 'KURUMSAL TARİHÇE',
});

const aboutPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'Köşk Düğün Salonu Hakkında',
  description: 'Polatlı Köşk Düğün Salonu kurumsal hikayesi, hizmet felsefesi ve salon standartları.',
  url: 'https://koskdugunsalonu.com/hakkimizda',
  mainEntity: {
    '@type': 'LocalBusiness',
    name: 'Köşk Düğün Salonu',
    url: 'https://koskdugunsalonu.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Gülveren, Kutluhan Sk. No: 2/2',
      addressLocality: 'Polatlı',
      addressRegion: 'Ankara',
      postalCode: '06960',
      addressCountry: 'TR',
    },
  },
};

export default function HakkimizdaPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />

      {/* Breadcrumb Navigation */}
      <Breadcrumb items={[{ label: 'Hakkımızda' }]} />

      {/* Header */}
      <section style={{ padding: '2.25rem 0 2rem 0', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '820px', margin: '0 auto' }}>
            <span style={{ fontSize: '0.84rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--color-cashmere)', fontWeight: 500, display: 'block', marginBottom: '0.5rem' }}>
              Köklü Bir Vizyon
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.4rem, 4.5vw, 3.8rem)', color: 'var(--color-anthracite)', marginBottom: '1.25rem', fontWeight: 450 }}>
              Polatlı’da Zarafetin ve Güvenin Adresi
            </h1>
            <p style={{ fontSize: '1.12rem', color: 'var(--color-text-secondary)', lineHeight: '1.75' }}>
              Köşk Düğün Salonu, Polatlı ve çevre ilçelerdeki çiftlerin en mutlu günlerini tesadüflere
              bırakmamak, hava koşullarından etkilenmeyen ferah ve konforlu bir kapalı düğün salonu deneyimi sunmak
              amacıyla kuruldu.
            </p>
          </div>
        </div>
      </section>

      {/* Story & Vision */}
      <section className="container" style={{ marginBottom: '5rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'clamp(2rem, 4vw, 4rem)',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative', width: '100%', aspectRatio: '4/3', borderRadius: 'var(--radius-xs)', overflow: 'hidden', boxShadow: '0 12px 32px rgba(44, 40, 38, 0.08)', border: '1px solid var(--color-stone)' }}>
            <Image
              src="/images/venue/kosk-karsilama-panosu-sovale-dekoru.webp"
              alt="Köşk Düğün Salonu Giriş Fuayesi ve Karşılama Şövale Dekoru"
              fill
              style={{ objectFit: 'cover' }}
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>

          <div>
            <span style={{ fontSize: '0.82rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-cashmere)', fontWeight: 500, display: 'block', marginBottom: '0.4rem' }}>
              Hikayemiz
            </span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', color: 'var(--color-anthracite)', marginBottom: '1.2rem', fontWeight: 450 }}>
              Büyük Davetlerde Konfor Standartlarını Yeniden Tanımladık
            </h2>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.2rem', lineHeight: '1.75' }}>
              Yıllar boyunca Polatlı’daki düğün organizasyonlarını gözlemlediğimizde, ailelerin ve çiftlerin
              en büyük endişelerinin kapalı salonlardaki havasızlık, basık tavanlar ve orkestra sesinin
              yarattığı uğultu olduğunu fark ettik.
            </p>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem', lineHeight: '1.75' }}>
              Bu eksikliği gidermek için yola çıktık: Kolonsuz ve ferah salon yapımız,
              yüksek tavanımız, geniş özel otoparkımız ve güçlü havalandırma sistemimizle tüm davetlilere ferah
              bir ortam sunuyoruz. Salonda kolon bulunmaması ve geniş dans pistimiz sayesinde kalabalık
              davetlerde bile herkes eğlenceyi rahatça takip edebilir.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'clamp(0.5rem, 2vw, 1.25rem)', borderTop: '1px solid var(--color-stone)', paddingTop: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
              <div>
                <span style={{ display: 'block', fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.35rem, 3.8vw, 2.2rem)', color: 'var(--color-anthracite)', fontWeight: 500, lineHeight: 1.2 }}>
                  1.000+
                </span>
                <span style={{ fontSize: 'clamp(0.72rem, 1.8vw, 0.82rem)', color: 'var(--color-cashmere)', display: 'block', marginTop: '0.2rem' }}>Mutlu Çift & Aile</span>
              </div>
              <div>
                <span style={{ display: 'block', fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.35rem, 3.8vw, 2.2rem)', color: 'var(--color-anthracite)', fontWeight: 500, lineHeight: 1.2 }}>
                  %99.4
                </span>
                <span style={{ fontSize: 'clamp(0.72rem, 1.8vw, 0.82rem)', color: 'var(--color-cashmere)', display: 'block', marginTop: '0.2rem' }}>Misafir Memnuniyeti</span>
              </div>
              <div>
                <span style={{ display: 'block', fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.35rem, 3.8vw, 2.2rem)', color: 'var(--color-anthracite)', fontWeight: 500, lineHeight: 1.2 }}>
                  15+ Yıl
                </span>
                <span style={{ fontSize: 'clamp(0.72rem, 1.8vw, 0.82rem)', color: 'var(--color-cashmere)', display: 'block', marginTop: '0.2rem' }}>Sektörel Deneyim</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Köşk Düğün Salonu Kilometre Taşları & Hikayemiz Zaman Tüneli */}
      <Timeline
        title="Köşk Hikayesi & Kilometre Taşları"
        periodLabel="2010 — 2026"
      />


      {/* CTA Section */}
      <section className="section-spacing" aria-label="Salonu Ziyaret ve Keşif Daveti">
        <div className="container" style={{ textAlign: 'center', maxWidth: '720px' }}>
          <span style={{ fontSize: '0.84rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-cashmere)', fontWeight: 500, display: 'block', marginBottom: '0.4rem' }}>
            Birlikte Planlayalım
          </span>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.4rem', color: 'var(--color-anthracite)', marginBottom: '1.25rem', fontWeight: 450 }}>
            Kahvemizi İçmeye ve Salonumuzu Gezmeye Davetlisiniz
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2.5rem', lineHeight: '1.75' }}>
            Düğün tarihinizi netleştirmeden önce salonumuzu ziyaret edin, geniş iç mekân ferahlığını hissedin
            ve aklınızdaki tüm soruları yöneticilerimizle yüz yüze değerlendirin.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.2rem', flexWrap: 'wrap' }}>
            <Link href="/iletisim" className="btn btn-primary">
              <CalendarCheck size={18} />
              <span>Keşif & Fiyat Teklifi Alın</span>
            </Link>
            <Link href="/referanslar" className="btn btn-outline">
              <MessageSquare size={18} />
              <span>Misafir Yorumlarını & Deneyimleri İnceleyin</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
