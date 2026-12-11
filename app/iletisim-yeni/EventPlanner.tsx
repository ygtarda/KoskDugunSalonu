'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarDays } from 'lucide-react';
import { bookingEventTypes } from '@/lib/contact-contract';
import styles from './page.module.css';

const sessions = ['Seans henüz belli değil', 'Gündüz', 'Akşam'] as const;
const guestCounts = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const formatCount = new Intl.NumberFormat('tr-TR');
const formatDate = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'UTC' });

export default function EventPlanner() {
  const [eventType, setEventType] = useState<string>(bookingEventTypes[0]);
  const [date, setDate] = useState('');
  const [session, setSession] = useState<string>(sessions[0]);
  const [guestCount, setGuestCount] = useState(600);
  const [showPlan, setShowPlan] = useState(false);
  const summaryHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (showPlan) summaryHeading.current?.focus();
  }, [showPlan]);

  function preparePlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowPlan(true);
  }

  return (
    <form className={styles.planner} onSubmit={preparePlan} onChange={() => setShowPlan(false)}
      aria-labelledby="event-planner-heading" aria-describedby="event-planner-privacy" autoComplete="off">
      <div className={styles.plannerHeader}>
        <div>
          <h2 id="event-planner-heading">Davet planlayıcı</h2>
          <p id="event-planner-privacy">Seçimleriniz bu sayfada kalır. Plan sunucuya gönderilmez veya kaydedilmez.</p>
        </div>
        <span className={styles.plannerIcon}><CalendarDays size={21} aria-hidden="true" /></span>
      </div>

      <div className={styles.plannerFields}>
        <label>
          Davet türü
          <select value={eventType} onChange={event => setEventType(event.target.value)}>
            {bookingEventTypes.map(type => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label>
          <span className={styles.labelTitle}>Tahmini tarih <small>İsteğe bağlı</small></span>
          <input type="date" value={date} onChange={event => setDate(event.target.value)} />
        </label>
        <label>
          Seans
          <select value={session} onChange={event => setSession(event.target.value)}>
            {sessions.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>
          Tahmini davetli sayısı
          <select value={guestCount} onChange={event => setGuestCount(Number(event.target.value))}>
            {guestCounts.map(count => <option key={count} value={count}>{formatCount.format(count)} kişi</option>)}
          </select>
        </label>
      </div>

      <button type="submit" className={`btn-enquiry ${styles.preparePlan}`}>Planı göster</button>
      {showPlan && (
        <div className={styles.planSummary}>
          <h3 ref={summaryHeading} tabIndex={-1}>Plan özeti</h3>
          <dl>
            <div><dt>Davet</dt><dd>{eventType}</dd></div>
            <div><dt>Tarih</dt><dd>{date ? formatDate.format(new Date(date)) : 'Henüz belli değil'}</dd></div>
            <div><dt>Seans</dt><dd>{session}</dd></div>
            <div><dt>Davetli</dt><dd>{formatCount.format(guestCount)} kişi</dd></div>
          </dl>
          <p>Tarih uygunluğunu veya fiyatı öğrenmek için salonla görüşebilirsiniz.</p>
        </div>
      )}
    </form>
  );
}
