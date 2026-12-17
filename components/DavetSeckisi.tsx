import EventIntent from './EventIntent';
import LoadingImage from '@/components/LoadingImage';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import firstDance from '@/public/images/venue/kosk-ilk-dans-sis-bulutu.webp';
import { dugunPage } from '@/lib/landing-pages/dugun';
import { kinaPage } from '@/lib/landing-pages/kina';
import { nisanPage } from '@/lib/landing-pages/nisan';
import { sunnetPage } from '@/lib/landing-pages/sunnet';
import { mezuniyetPage } from '@/lib/landing-pages/mezuniyet';
import { kurumsalPage } from '@/lib/landing-pages/kurumsal';
import table from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';
import type { CSSProperties } from 'react';
import styles from './DavetSeckisi.module.css';

const events = [
  {
    title: 'Düğün',
    hero: dugunPage.hero.image,
    detail: 'Nikâh masanızdan ilk dansa kadar gecenin akışını birlikte planlayalım. Kolonsuz salonumuzda 1.000 kişiye kadar misafirinizi ağırlayabilirsiniz.',
    description: 'Nikâhtan ilk dansa',
    href: `/${dugunPage.slug}`,
    image: firstDance,
    alt: 'Köşk’ün dans pistinde ilk dansını yapan çift',
  },
  {
    title: 'Söz ve nişan',
    detail: 'Yüzükler takılırken aileleriniz hemen yanınızda olsun. Merasim alanını, aile masalarını ve fotoğraf köşesini davetli sayınıza göre düzenleyelim.',
    description: 'Yüzük merasimi ve aile fotoğrafları',
    href: `/${nisanPage.slug}`,
    ...nisanPage.hero,
  },
  {
    title: 'Kına gecesi',
    detail: 'Kına türküsünden son dansa kadar gecenin ritmini siz belirleyin. Kına sahnesini, ışıkları ve pist çevresindeki masaları birlikte planlayalım.',
    description: 'Kına merasimi, müzik ve dans',
    href: `/${kinaPage.slug}`,
    ...kinaPage.hero,
  },
  {
    title: 'Sünnet düğünü',
    description: 'Ailece kutlama ve ikramlar',
    detail: 'Aileniz ve dostlarınızla aynı sofrada buluşun. Misafirlerin karşılanmasından merasime, ikramdan eğlenceye kadar günün akışını birlikte belirleyelim.',
    href: `/${sunnetPage.slug}`,
    ...sunnetPage.hero,
  },
  {
    title: 'Mezuniyet balosu',
    hero: mezuniyetPage.hero.image,
    description: 'Son dersten dans pistine',
    detail: 'Son dersin ardından bu kez dans pistinde buluşun. Öğretmenleriniz ve ailelerinizle paylaşacağınız gece için sahne sırasını ve sınıf masalarını planlayalım.',
    href: `/${mezuniyetPage.slug}`,
    ...mezuniyetPage.detailPhoto,
  },
  {
    title: 'Özel ve kurumsal davetler',
    hero: kurumsalPage.hero.image,
    description: 'Kokteyl, yıl dönümü ve gala',
    detail: 'Kokteyl, yıl dönümü ya da şirket galası için masa düzenini, ikramları ve sahne akışını birlikte planlayalım.',
    href: '/iletisim#randevu-formu',
    label: 'Özel davet planla',
    secondary: { href: `/${kurumsalPage.slug}`, label: 'Kurumsal ve gala' },
    image: table,
    alt: 'Köşk’te altın tonlarında şamdan ve çiçeklerle hazırlanmış davet masası',
  },
];

export default function DavetSeckisi() {
  return (
    <section className={styles.section} aria-labelledby="davet-seckisi-baslik">
      <div className={styles.header}>
        <h2 id="davet-seckisi-baslik">Köşk’te davetler</h2>
        <Link href="/hizmetler" className={styles.allEvents}>
          Tüm hizmetler <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <DavetKartlari />
    </section>
  );
}

function DavetKartlari() {
  return (
    <ul className={styles.events} style={{ '--count': events.length } as CSSProperties}>
      {events.map(({ title, description, detail, href, label = 'Ayrıntıları incele', secondary, image, hero, alt }, index) => (
        <li key={href} style={{ '--index': index } as CSSProperties} className={index === 0 ? styles.featured : undefined}>
          <EventIntent className={styles.event} href={secondary?.href ?? href} src={(hero ?? image).src}>
            <span className={styles.branch} aria-hidden="true" />
            <div className={styles.photo}>
              <LoadingImage
                src={image}
                alt={alt}
                width={image.width}
                height={image.height}
                sizes={index === 0
                  ? '(max-width: 760px) 45vw, (max-width: 1024px) 54vw, (max-width: 1310px) 45vw, 590px'
                  : '(max-width: 760px) 45vw, (max-width: 1024px) 15vw, (max-width: 1310px) 45vw, 590px'}
                loading="lazy"
                placeholder="blur"
              />
            </div>
            <div className={styles.caption} data-card-caption>
              <div>
                <span className={styles.number} aria-hidden="true">
                  <b>0{index + 1}</b><span className={styles.track} />0{events.length}
                </span>
                <h3>{title}</h3>
                <p className={styles.summary}>{description}</p>
                <p className={styles.detail}>{detail}</p>
                <div className={styles.actions}>
                  <Link href={href} prefetch={false} className={styles.more} aria-label={`${title} — ${label}`}>
                    <span>{label}</span>
                    <ArrowUpRight size={18} aria-hidden />
                  </Link>
                  {secondary && (
                    <Link href={secondary.href} prefetch={false} className={styles.more}>
                      <span>{secondary.label}</span>
                      <ArrowUpRight size={18} aria-hidden />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </EventIntent>
        </li>
      ))}
    </ul>
  );
}
