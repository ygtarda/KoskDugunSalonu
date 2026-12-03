import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, MapPin, Phone } from 'lucide-react';
import CinematicHero from '@/components/CinematicHero';
import panorama from '@/public/images/venue/kosk-balo-salonu-panoramik-oturma-duzeni.webp';
import table from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';
import stage from '@/public/images/venue/kosk-nikah-kursusu-ve-dans-pisti-acisi.webp';
import styles from './page.module.css';

const venueFeatures = [
  { label: 'Kapasite', value: '1.000 kişilik' },
  { label: 'Salon düzeni', value: 'Kolonsuz kapalı alan' },
  { label: 'Tavan yüksekliği', value: '6,5 metre' },
  { label: 'Misafirler için', value: 'Geniş özel otopark' },
];

export default function HomePage() {
  return (
    <div className={styles.home}>
      <CinematicHero />

      <div className={styles.wrap}>
        <section className={styles.overview} id="salon-ozellikleri" aria-labelledby="overview-title">
          <h2 id="overview-title">Köşk’ü keşfedin</h2>
          <dl className={styles.features}>
            {venueFeatures.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.album} aria-labelledby="album-title">
          <div className={styles.albumIntro}>
            <h2 id="album-title">Sahneden <em>masalara</em></h2>
            <Link href="/galeri" className={styles.textLink}>Tüm fotoğraflar <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className={styles.spread}>
            <figure className={styles.overviewPhoto}>
              <div className={styles.photo}>
                <Image src={panorama} alt="Köşk Düğün Salonu’nun panoramik oturma düzeni"
                  fill loading="lazy" placeholder="blur" sizes="(max-width: 640px) 100vw, (max-width: 1300px) 56vw, 680px" />
              </div>
              <figcaption>Salonun genel görünümü</figcaption>
            </figure>
            <figure className={styles.tablePhoto}>
              <div className={styles.photo}>
                <Image src={table} alt="Sıcak aydınlatma altında çiçek vazosu ve beyaz sandalyeler"
                  fill loading="lazy" placeholder="blur" sizes="(max-width: 640px) 50vw, (max-width: 1300px) 34vw, 415px" />
              </div>
              <figcaption>Masa düzeni</figcaption>
            </figure>
            <figure className={styles.stagePhoto}>
              <div className={styles.photo}>
                <Image src={stage} alt="Dans pistinden nikâh sahnesine bakış"
                  fill loading="lazy" placeholder="blur" sizes="(max-width: 640px) 50vw, (max-width: 1300px) 34vw, 415px" />
              </div>
              <figcaption>Pist ve nikâh sahnesi</figcaption>
            </figure>
          </div>
        </section>
      </div>

      <section className={styles.visit} aria-labelledby="visit-title">
        <div className={`${styles.wrap} ${styles.visitLayout}`}>
          <div className={styles.visitIntro}>
            <h2 id="visit-title">Köşk’te buluşalım.</h2>
            <p>Salonu gezin, davet tarihinizi ve hazırlıklarınızı birlikte konuşalım.</p>
          </div>
          <address className={styles.contact}>
            <div><MapPin size={20} aria-hidden="true" /><p>Gülveren, Kutluhan Sk. No: 2/2,<br />06960 Polatlı / Ankara</p></div>
            <a href="tel:+905382969079"><Phone size={18} aria-hidden="true" /> 0538 296 90 79</a>
            <Link href="/iletisim#randevu-formu" className={`btn-enquiry ${styles.appointment}`}>
              Ziyaret talebi gönder <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </address>
        </div>
      </section>
    </div>
  );
}
