import { ExternalLink } from 'lucide-react';
import { GOOGLE_BUSINESS_URL } from '@/data/reviews';

export default function GoogleReviewsWidget() {
  return (
    <div style={{ textAlign: 'center' }}>
      <a href={GOOGLE_BUSINESS_URL} className="btn btn-outline" target="_blank" rel="noopener noreferrer">
        Google Haritalar’da yorumları görün
        <ExternalLink size={16} aria-hidden="true" />
      </a>
    </div>
  );
}
