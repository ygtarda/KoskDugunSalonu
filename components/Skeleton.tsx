import styles from './Skeleton.module.css';

export function MediaSkeleton({ preview = false }: { preview?: boolean }) {
  return <span data-preview={preview || undefined} className={`${styles.block} ${styles.media}`} aria-hidden="true" />;
}

const labels = {
  booking: 'Teklif formu',
  timeline: 'Zaman tüneli',
  gallery: 'Fotoğraf galerisi',
  carousel: 'Fotoğraf vitrini',
};

export function SectionSkeleton({ layout }: { layout: keyof typeof labels }) {
  const count = { booking: 3, timeline: 3, gallery: 6, carousel: 3 }[layout];
  return (
    <div role="status" aria-label={`${labels[layout]} yükleniyor`} className={styles[layout]}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.item} aria-hidden="true">
          <span className={styles.block} />
          <span className={styles.block} />
          <span className={styles.block} />
        </div>
      ))}
    </div>
  );
}
