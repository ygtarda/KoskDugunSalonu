import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import firstDance from '@/public/images/venue/kosk-ilk-dans-sis-bulutu.webp';
import { dugunPage } from '@/lib/landing-pages/dugun';
import { kinaPage } from '@/lib/landing-pages/kina';
import { nisanPage } from '@/lib/landing-pages/nisan';
import styles from './DavetSeckisi.module.css';

const events = [
  {
    title: 'Düğün',
    description: 'Nikâhtan ilk dansa',
    href: `/${dugunPage.slug}`,
    image: firstDance,
    alt: 'Köşk’ün dans pistinde ilk dansını yapan çift',
  },
  {
    title: 'Söz ve nişan',
    description: 'Yüzük merasimi ve aile fotoğrafları',
    href: `/${nisanPage.slug}`,
    ...nisanPage.hero,
  },
  {
    title: 'Kına gecesi',
    description: 'Kına merasimi, müzik ve dans',
    href: `/${kinaPage.slug}`,
    image: kinaPage.hero.image,
    alt: 'Köşk’ün sahnesi ve dans pisti',
  },
];

export default function DavetSeckisi() {
  return (
    <section className={styles.section} aria-labelledby="davet-seckisi-baslik">
      <div className={styles.header}>
        <h2 id="davet-seckisi-baslik">Köşk’te nasıl bir davet hayal ediyorsunuz?</h2>
        <Link href="/hizmetler" className={styles.allEvents}>
          Tüm davet türleri <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <ul className={styles.events}>
        {events.map(({ title, description, href, image, alt }, index) => (
          <li key={href} className={index === 0 ? styles.featured : undefined}>
            <Link href={href} className={styles.event}>
              <div className={styles.photo}>
                <Image
                  src={image}
                  alt={alt}
                  fill
                  sizes={index === 0
                    ? '(max-width: 760px) 90vw, (max-width: 1310px) 54vw, 710px'
                    : '(max-width: 380px) 85px, (max-width: 760px) 24vw, (max-width: 1310px) 15vw, 190px'}
                  loading="lazy"
                  placeholder="blur"
                />
              </div>
              <div className={styles.caption}>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
                <span className={styles.arrow} aria-hidden="true"><ArrowUpRight size={19} /></span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
