import { ArrowUpRight, Instagram } from 'lucide-react';
import { instagramHandle, venueInstagram } from '@/lib/venue-details';
import table from '@/public/images/venue/kosk-masa-duzeni-gold-vazo-samdan.webp';
import dance from '@/public/images/venue/kosk-ilk-dans-sis-bulutu.webp';
import stage from '@/public/images/venue/kosk-sahne-amber-sicak-isik-sov.webp';
import LoadingImage from './LoadingImage';
import styles from './InstagramInvitation.module.css';

export default function InstagramInvitation() {
  return (
    <a id="instagram" className={styles.card} href={venueInstagram} target="_blank" rel="noopener noreferrer">
      <div className={styles.copy}>
        <span className={styles.account}><Instagram size={19} aria-hidden />@{instagramHandle}</span>
        <h2>Köşk’ten yeni kareler</h2>
        <span className={styles.follow}>Instagram’da takip edin <ArrowUpRight size={17} aria-hidden /></span>
      </div>
      <div className={styles.strip} aria-hidden="true">
        {[table, dance, stage].map(photo => (
          <div className={styles.frame} key={photo.src}>
            <LoadingImage src={photo} alt="" fill sizes="(max-width: 700px) 29vw, (max-width: 1200px) 16vw, 185px"
              loading="lazy" placeholder="blur" retryMode="auto" />
          </div>
        ))}
      </div>
    </a>
  );
}
