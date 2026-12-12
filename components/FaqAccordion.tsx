import FaqLayoutMotion from './FaqLayoutMotion';
import styles from './FaqAccordion.module.css';

export interface FaqItem {
  question: string;
  answer: string;
  category?: string;
}

export default function FaqAccordion({ items, openFirst = true }: { items: FaqItem[]; openFirst?: boolean }) {
  return (
    <FaqLayoutMotion>
      {items.map(({ question, answer }, index) => (
        <details key={question} className={`animated-disclosure ${styles.accordionItem}`} open={openFirst && index === 0}>
          <summary className={styles.questionButton}>
            <span>{question}</span>
            <span className={styles.indicator} aria-hidden="true" />
          </summary>
          <div className={styles.answerContent}><p>{answer}</p></div>
        </details>
      ))}
    </FaqLayoutMotion>
  );
}
