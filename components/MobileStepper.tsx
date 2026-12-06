'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './MobileStepper.module.css';

export default function MobileStepper({ labels, active, onSelect, label }: {
  labels: string[];
  active: number;
  onSelect: (index: number) => void;
  label: string;
}) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button type="button" aria-label={`Önceki: ${label}`}
        onClick={() => onSelect((active - 1 + labels.length) % labels.length)}>
        <ChevronLeft size={19} aria-hidden="true" />
      </button>
      <span className={styles.selection} key={active} aria-live="polite">
        <strong>{labels[active]}</strong>
        <small>{active + 1} / {labels.length}</small>
      </span>
      <button type="button" aria-label={`Sonraki: ${label}`}
        onClick={() => onSelect((active + 1) % labels.length)}>
        <ChevronRight size={19} aria-hidden="true" />
      </button>
    </div>
  );
}
