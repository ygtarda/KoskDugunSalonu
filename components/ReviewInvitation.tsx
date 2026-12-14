import { ArrowUpRight } from 'lucide-react';
import { GOOGLE_REVIEW_URL } from '@/data/reviews';
import styles from './ReviewInvitation.module.css';

export default function ReviewInvitation({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? `${styles.invitation} ${styles.compact}` : styles.invitation} id="yorum-yaz" aria-label={compact ? "Google yorumu" : undefined} aria-labelledby={compact ? undefined : "review-title"}>
      <svg className={styles.letter} viewBox="0 0 144 108" aria-hidden="true">
        <g stroke="#bd9967" strokeLinejoin="round" transform="rotate(-9 72 54)">
          <rect x="19" y="21" width="106" height="70" rx="4" fill="#ead5b8" />
          <path d="M20 89 72 48 124 89Q123 91 121 91H23Q20 91 20 89Z" fill="#fff6e6" />
          <path d="M19 24Q20 21 23 21H121Q125 21 125 24L76 61Q72 64 68 61Z" fill="#fffdf7" />
          <circle cx="72" cy="58" r="15" fill="#853d45" />
          <circle cx="72" cy="58" r="12" fill="none" />
          <path d="M72 65C55 53 69 49 72 55C75 49 89 53 72 65" fill="#ffdfaf" stroke="none" />
        </g>
        <path fill="#e2bb81" d="m14 9 2 8 7 2-7 2-2 8-2-8-7-2 7-2ZM131 71l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
      </svg>
      <div>
        <h2 id="review-title">{compact ? 'Köşk’te geceniz nasıldı?' : 'Köşk’te aklınızda ne kaldı?'}</h2>
        {!compact && <p>İlk danstan son şarkıya, gecenizi bir de sizden dinleyelim.</p>}
      </div>
      <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">
        Google’da yorum yazın <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </section>
  );
}
