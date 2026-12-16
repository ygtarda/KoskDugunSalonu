import { CircleParking, Download, MapPin, Navigation, ArrowUpRight, Phone } from 'lucide-react';
import LoadingImage from '@/components/LoadingImage';
import CopyAddress from '@/components/CopyAddress';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import Link from 'next/link';
import { siteUrl, venueAddress, venueDirectionsUrl, venueName, venueTelephone } from '@/lib/venue-details';
import hall from '@/public/images/venue/kosk-ana-balo-salonu-genel-perspektif.webp';
import qr from '@/public/kosk-ulasim.png';
import s from './GuestDirections.module.css';

const message = encodeURIComponent(`Davetimizde görüşmek üzere!\n${venueName}\n${venueAddress}\nYol tarifi ve otopark bilgileri: ${siteUrl}/ulasim`);
const apple = 'https://maps.apple.com/?daddr=' + encodeURIComponent(venueAddress);

export default function GuestDirections({ standalone = false }: { standalone?: boolean }) {
  if (!standalone) return (
    <article className={s.ticket} id="misafir-karti" aria-labelledby="guest-title">
      <div className={s.photo}>
        <LoadingImage src={hall} alt="Köşk Düğün Salonu’nun sahnesi ve dans pisti"
          fill sizes="(max-width: 780px) 70px, (max-width: 1024px) 170px, 240px"
          placeholder="blur" loading="lazy" />
      </div>
      <div className={s.intro}>
        <h2 id="guest-title">Misafir ulaşım kartı</h2>
        <p>Yol tarifini paylaşın veya QR kodunu davetiyenize ekleyin.</p>
      </div>
      <div className={s.actions}>
        <a href={`https://wa.me/?text=${message}`} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={17} /> WhatsApp’ta paylaş
        </a>
        <Link prefetch={false} href="/ulasim">Kartı aç <ArrowUpRight size={16} aria-hidden /></Link>
      </div>
      <a className={s.download} href={qr.src} download="Kosk-Ulasim-QR.png">
        <span className={s.stamp}>
          <LoadingImage src={qr} alt="" width={96} height={96} sizes="96px"
            loading="lazy" placeholder="blur" retryMode="auto" />
        </span>
        <span><Download size={15} aria-hidden /> QR kodunu indir</span>
      </a>
    </article>
  );

  return (
    <article className={s.card} aria-labelledby="guest-title">
      <div className={s.cover}>
        <LoadingImage src={hall} alt="Köşk Düğün Salonu’nun sahnesi ve oturma düzeni"
          priority loading="eager" placeholder="blur"
          fill sizes="(max-width: 760px) 94vw, (max-width: 1280px) 44vw, 550px" />
        <div className={s.caption}>
          <span>Polatlı · Ankara</span>
          <strong>{venueName}</strong>
        </div>
      </div>
      <div className={s.info}>
        <h1 id="guest-title">Misafir ulaşım kartı</h1>
        <address><MapPin aria-hidden size={19} />{venueAddress}</address>
        <div className={s.copy}><CopyAddress /></div>
        <div className={s.maps}>
          <a href={venueDirectionsUrl} target="_blank" rel="noopener noreferrer">
            <Navigation size={17} aria-hidden /> Google Haritalar
          </a>
          <a href={apple} target="_blank" rel="noopener noreferrer">
            Apple Haritalar <ArrowUpRight size={17} aria-hidden />
          </a>
        </div>
        <p><CircleParking size={19} aria-hidden />Salonun önünde geniş özel otopark bulunur.</p>
        <a href={`tel:${venueTelephone}`}><Phone size={17} aria-hidden />0538 296 90 79</a>
        <div className={s.share}>
          <div className={s.code}>
          <LoadingImage src={qr} alt="Ulaşım kartını açan QR kod" width={120} height={120}
            loading="lazy" sizes="120px" placeholder="blur" retryMode="auto" />
          </div>
          <div>
            <h3>Misafirlerinizle paylaşın</h3>
            <a href={`https://wa.me/?text=${message}`} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={17} /> WhatsApp’ta paylaş
            </a>
            <a href={qr.src} download="Kosk-Ulasim-QR.png"><Download size={17} aria-hidden />QR kodunu indir</a>
          </div>
        </div>
      </div>
    </article>
  );
}
