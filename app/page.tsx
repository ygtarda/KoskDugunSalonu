import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import AtmosphereSwitcher from '@/components/AtmosphereSwitcher';
import CinematicHero from '@/components/CinematicHero';
import receptionPhoto from '@/public/images/venue/kosk-ziyafet-masalari-ve-orkestra-gorunumu.webp';
import styles from './page.module.css';

export default function HomePage() {
  return (
    <>
      <CinematicHero />

      <section id="salon-ozellikleri" className={styles.facts} aria-label="Salon özellikleri">
        <dl className="container">
          <div><dt>Kapasite</dt><dd>1.000 kişilik kapalı salon</dd></div>
          <div><dt>Salon düzeni</dt><dd>Kolonsuz geniş alan</dd></div>
          <div><dt>Tavan yüksekliği</dt><dd>6,5 metre</dd></div>
          <div><dt>Otopark</dt><dd>Geniş özel otopark</dd></div>
        </dl>
      </section>

      <section className={styles.gallerySection} aria-labelledby="gallery-title">
        <div className={`container ${styles.section}`}>
          <div className={styles.sectionHeading}>
            <h2 id="gallery-title">Salondan kareler</h2>
          </div>
          <Link href="/galeri" className={styles.galleryCard} aria-label="Fotoğraf galerisini aç">
            <div className={styles.galleryMedia}>
              <Image src={receptionPhoto} alt="Çiçeklerle süslenmiş davet masaları ve orkestra sahnesi"
                fill loading="lazy" placeholder="blur" sizes="(max-width: 1200px) 100vw, 1120px" />
            </div>
            <span>Fotoğraf galerisini aç <ArrowUpRight size={17} aria-hidden="true" /></span>
          </Link>
        </div>
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="atmosphere-title">
        <div className={styles.sectionHeading}>
          <h2 id="atmosphere-title">Salonun farklı atmosferleri</h2>
        </div>
        <AtmosphereSwitcher />
      </section>

      <section className={styles.visit} aria-labelledby="visit-title">
        <div className="container">
          <h2 id="visit-title">Salonu yerinde görün</h2>
          <p>Davet tarihinizi paylaşın, müsaitliği öğrenin ve salonu gezmek için randevu isteyin.</p>
          <Link href="/iletisim#randevu-formu" className={styles.primary}>
            Ziyaret talebi oluştur <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
