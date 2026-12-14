'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  UserRound,
  Phone,
  Send,
  Mail,
  Users,
  ArrowRight,
  RotateCcw,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import styles from './BookingForm.module.css';
import { readDraft, saveDraft, clearDraft } from '@/lib/booking-draft';
import { getBookingNameError } from '@/lib/booking-name';

import { bookingEventTypes, type BookingReceipt } from '@/lib/contact-contract';

const EVENT_TYPES: readonly string[] = bookingEventTypes;

const BOOKING_STEPS = [
  { label: 'İletişim', title: 'Size nasıl ulaşalım?' },
  { label: 'Davet', title: 'Davetinizi planlayın' },
  { label: 'Onay', title: 'Talebinizi gözden geçirin' },
] as const;

// Hizmetler sayfasından gelen parametrelerle eşleşme haritası
const PACKAGE_PARAM_MAP: Record<string, { eventType: string; defaultGuests: number }> = {
  dugun: { eventType: 'Düğün Daveti', defaultGuests: 800 },
  kina: { eventType: 'Kına Gecesi', defaultGuests: 600 },
  nisan: { eventType: 'Nişan & Söz Töreni', defaultGuests: 400 },
  sunnet: { eventType: 'Sünnet Düğünü', defaultGuests: 600 },
  kurumsal: { eventType: 'Kurumsal Davet & Gala', defaultGuests: 500 },
  mezuniyet: { eventType: 'Mezuniyet Kutlaması', defaultGuests: 500 },
};


// Turkish Month and Day Names
const TURKISH_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const TURKISH_WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

// Turkish Phone Formatter: 05XX XXX XX XX
function formatTurkishPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('90') && digits.length > 10) {
    digits = digits.slice(2);
  }
  if (digits.length > 0 && !digits.startsWith('0')) {
    digits = '0' + digits;
  }
  digits = digits.slice(0, 11);

  if (!digits) return '';
  let result = digits.slice(0, 4);
  if (digits.length > 4) {
    result += ' ' + digits.slice(4, 7);
  }
  if (digits.length > 7) {
    result += ' ' + digits.slice(7, 9);
  }
  if (digits.length > 9) {
    result += ' ' + digits.slice(9, 11);
  }
  return result;
}

// Date Formatter: "18 Temmuz 2026, Cumartesi"
function formatDisplayDate(date: Date | null): string {
  if (!date) return '';
  const day = date.getDate();
  const month = TURKISH_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  const dayNames = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const dayName = dayNames[date.getDay()];
  return `${day} ${month} ${year}, ${dayName}`;
}

export default function BookingForm({ presentation }: { presentation?: 'letter' } = {}) {
  const isLetter = presentation === 'letter';
  const paperRef = useRef<HTMLDivElement>(null);
  const paperFlight = useRef<AbortController | null>(null);
  useEffect(() => () => paperFlight.current?.abort(), []);

  const searchParams = useSearchParams();
  const paketParam = searchParams.get('paket');

  // Current Step: 1, 2, or 3
  const [currentStep, setCurrentStep] = useState(1);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(currentStep);
  const activeStep = BOOKING_STEPS[currentStep - 1];

  useEffect(() => {
    if (previousStep.current !== currentStep) stepHeading.current?.focus();
    previousStep.current = currentStep;
  }, [currentStep]);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [selectedPackageBadge, setSelectedPackageBadge] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [timeSlot, setTimeSlot] = useState<'aksam' | 'gunduz'>('aksam');
  const [guestCount, setGuestCount] = useState<number>(600);
  const [displayGuestCount, setDisplayGuestCount] = useState<number>(600);
  const [isSliderAnimated, setIsSliderAnimated] = useState<boolean>(true);
  const [notes, setNotes] = useState('');
  // Anti-bot Spam Koruması (Honeypot & Zaman Kilidi)
  const [hpWebsite, setHpWebsite] = useState('');
  const formLoadedAtRef = useRef<number>(Date.now());
  const animFrameRef = useRef<number | null>(null);

  // Butona basıldığında veya + / - tıklandığında çubuğun pat pat değil, akışkan animasyonla sürüklenmesi
  const animateToGuestCount = (targetVal: number) => {
    const clampedTarget = Math.max(100, Math.min(1000, targetVal));
    setGuestCount(clampedTarget);
    setIsSliderAnimated(true);

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }

    if (isLetter && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayGuestCount(clampedTarget);
      return;
    }

    const startVal = displayGuestCount;
    const diff = clampedTarget - startVal;
    if (diff === 0) return;

    const duration = 440; // ms
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // İpeksi cubic ease-out formülü
      const ease = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.round(startVal + diff * ease);

      if (progress >= 1) {
        setDisplayGuestCount(clampedTarget);
      } else {
        setDisplayGuestCount(Math.round(currentVal / 5) * 5);
        animFrameRef.current = requestAnimationFrame(step);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  };

  // Elle sürükleme yapıldığında gecikmesiz anlık takip
  const handleRangeInput = (val: number) => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    setIsSliderAnimated(false);
    setGuestCount(val);
    setDisplayGuestCount(val);
  };

  const [draftReady, setDraftReady] = useState(false);
  const [restored, setRestored] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const accepted = useRef(false);
  const originalExpiry = useRef<number>();

  useEffect(() => {
    const record = readDraft();
    if (record) {
      const { draft, expires } = record;
      originalExpiry.current = expires;
      const day = draft.day === null ? null : new Date(draft.day);
      const validDay = day && day.getTime() >= new Date().setHours(0, 0, 0, 0) ? day : null;
      setFullName(draft.fullName);
      setPhone(draft.phone);
      setEmail(draft.email);
      setNotes(draft.notes);
      setSelectedDate(validDay);
      if (validDay) setCalendarMonth(validDay);
      setTimeSlot(draft.timeSlot);
      setEventType(draft.eventType);
      setGuestCount(draft.guestCount);
      setDisplayGuestCount(draft.guestCount);
      const step = draft.step === 3 && !validDay ? 2 : draft.step;
      previousStep.current = step;
      setCurrentStep(step);
      setRestored(true);
    }
    setDraftReady(true);
    return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
  }, []);

  // URL'deki ?paket= parametresini otomatik seç ve ardından URL'den temizle (yenilemede kalıcı olmasın)
  useEffect(() => {
    if (paketParam) {
      const cleanParam = paketParam.toLowerCase().trim();
      let matchedPackage: string | null = null;
      if (Object.prototype.hasOwnProperty.call(PACKAGE_PARAM_MAP, cleanParam)) {
        matchedPackage = PACKAGE_PARAM_MAP[cleanParam].eventType;
        const targetGuests = PACKAGE_PARAM_MAP[cleanParam].defaultGuests;
        setEventType(matchedPackage);
        setGuestCount(targetGuests);
        setDisplayGuestCount(targetGuests);
        setSelectedPackageBadge(matchedPackage);
      } else {
        const found = EVENT_TYPES.find((t) =>
          t.toLowerCase().includes(cleanParam)
        );
        if (found) {
          matchedPackage = found;
          setEventType(found);
          setSelectedPackageBadge(found);
        }
      }

      if (matchedPackage) {
        originalExpiry.current = undefined;
        setCurrentStep(step => Math.min(step, 2));
      }

      // Sayfa yenilendiğinde parametrenin sabit kalmaması için adresten ?paket= sorgusunu temizle
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete('paket');
      window.history.replaceState(null, '', cleanUrl);
    }

    const hash = window.location.hash;
    if (hash === '#concierge-booking-form' || (paketParam && !hash)) {
      document.getElementById('randevu-formu')?.scrollIntoView({ block: 'start' });
    }
  }, [paketParam]);


  // Interactive UI States
  const [isSelectOpen, setIsSelectOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const today = new Date();
    today.setDate(1);
    return today;
  });

  // Validation States
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFolding, setIsFolding] = useState(false);
  const [receipt, setReceipt] = useState<BookingReceipt | null>(null);
  const retry = useRef<{ body: string; key: string } | null>(null);
  const receiptHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!receipt) return;
    if (isLetter) {
      const heading = receiptHeading.current;
      heading?.focus({ preventScroll: true });
      const top = heading?.getBoundingClientRect().top ?? 0;
      if (top < 80 || top > window.innerHeight * .7) {
        heading?.scrollIntoView({
          block: 'start',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
      }
    } else {
      receiptHeading.current?.focus();
    }
  }, [isLetter, receipt]);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!draftReady || receipt || accepted.current) return;
    if (!fullName && !phone && !email && !notes && !selectedDate && currentStep === 1 &&
        eventType === EVENT_TYPES[0] && guestCount === 600 && timeSlot === 'aksam') {
      clearDraft();
      setSaved(false);
      setConfirmClear(false);
      return;
    }
    setSaved(saveDraft({
      fullName, phone, email, notes, timeSlot, guestCount, eventType,
      day: selectedDate?.getTime() ?? null, step: currentStep,
    }, originalExpiry.current));
    originalExpiry.current = undefined;
  }, [draftReady, receipt, fullName, phone, email, notes, timeSlot, guestCount, eventType, selectedDate, currentStep]);

  // Refs
  const selectRef = useRef<HTMLDivElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) {
        setIsSelectOpen(false);
      }
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setIsCalendarOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [focusedDay, setFocusedDay] = useState(1);
  const focusAfterMonthChange = useRef(false);

  useEffect(() => {
    if (isSelectOpen) selectRef.current?.querySelector<HTMLElement>('[aria-selected=true]')?.focus();
  }, [isSelectOpen]);

  useEffect(() => {
    if (!isCalendarOpen || !focusAfterMonthChange.current) return;
    focusAfterMonthChange.current = false;
    calendarRef.current?.querySelector<HTMLElement>(`[data-day="${focusedDay}"]`)?.focus();
  }, [isCalendarOpen, calendarMonth, focusedDay]);

  function closePopup(id: 'eventType' | 'eventDate') {
    setIsSelectOpen(false);
    setIsCalendarOpen(false);
    document.getElementById(`field-${id}`)?.focus({ preventScroll: true });
  }

  function navigateOptions(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePopup('eventType');
      return;
    }
    const options = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role=option]'));
    const index = options.indexOf(event.target as HTMLElement);
    const target: Record<string, number> = {
      ArrowDown: (index + 1) % options.length,
      ArrowUp: (index + options.length - 1) % options.length,
      Home: 0, End: options.length - 1,
    };
    const next = options[target[event.key]];
    if (next) {
      event.preventDefault();
      options.forEach(option => { option.tabIndex = option === next ? 0 : -1; });
      next.focus();
    }
  }

  function navigateCalendar(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePopup('eventDate');
      return;
    }
    const day = Number((event.target as HTMLElement).dataset.day);
    if (!day) return;
    const offset: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(event.key in offset)) return;
    event.preventDefault();
    const next = new Date(year, month, day + offset[event.key]);
    if (next < today) return;
    focusAfterMonthChange.current = true;
    setFocusedDay(next.getDate());
    if (next.getMonth() !== month) setCalendarMonth(next);
  }

  // Validation Functions
  const validateField = (name: string, value: any): string => {
    switch (name) {
      case 'fullName':
        return getBookingNameError(value || '');
      case 'phone': {
        const digits = (value || '').replace(/\D/g, '');
        if (!digits) {
          return 'Telefon numarası randevu planlaması için zorunludur.';
        }
        if (digits.length < 11 || !digits.startsWith('05')) {
          return 'Geçerli bir cep telefonu girin (Örn: 0532 000 00 00).';
        }
        return '';
      }
      case 'email':
        if (value && value.trim().length > 0) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            return 'Lütfen geçerli bir e-posta adresi yazın veya boş bırakın.';
          }
        }
        return '';
      case 'eventDate':
        if (!value) {
          return 'Lütfen organizasyonunuz için tahmini bir tarih seçin.';
        }
        return '';
      default:
        return '';
    }
  };

  const handleBlur = (field: string, value: any) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTurkishPhone(e.target.value);
    setPhone(formatted);
    if (touched.phone) {
      setErrors((prev) => ({ ...prev, phone: validateField('phone', formatted) }));
    }
  };

  // Step 1 Validation & Proceed
  const handleProceedToStep2 = () => {
    const errName = validateField('fullName', fullName);
    const errPhone = validateField('phone', phone);
    const errEmail = validateField('email', email);

    setTouched((prev) => ({ ...prev, fullName: true, phone: true, email: true }));
    setErrors((prev) => ({ ...prev, fullName: errName, phone: errPhone, email: errEmail }));

    const firstInvalid = errName ? 'fullName' : errPhone ? 'phone' : errEmail ? 'email' : null;
    if (firstInvalid) {
      requestAnimationFrame(() => document.getElementById(`field-${firstInvalid}`)?.focus());
      return;
    }
    setCurrentStep(2);
  };

  // Step 2 Validation & Proceed
  const handleProceedToStep3 = () => {
    const errDate = validateField('eventDate', selectedDate);
    setTouched((prev) => ({ ...prev, eventDate: true }));
    setErrors((prev) => ({ ...prev, eventDate: errDate }));

    if (errDate) {
      requestAnimationFrame(() => document.getElementById('field-eventDate')?.focus());
      return;
    }
    setCurrentStep(3);
  };

  // Calendar Day Computation
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    const prev = new Date(year, month - 1, 1);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    if (prev >= thisMonth) {
      setCalendarMonth(prev);
    }
  };

  const handleNextMonth = () => {
    setCalendarMonth(new Date(year, month + 1, 1));
  };

  const isPrevMonthDisabled = () => {
    const prev = new Date(year, month - 1, 1);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    return prev < thisMonth;
  };

  const handleSelectDate = (dayNum: number) => {
    const picked = new Date(year, month, dayNum);
    setSelectedDate(picked);
    closePopup('eventDate');
    setTouched((prev) => ({ ...prev, eventDate: true }));
    setErrors((prev) => ({ ...prev, eventDate: '' }));
  };

  // Final Submit Handler: API rotasına istek atar ve e-posta tetikler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLetter && paperFlight.current) return;
    if (!navigator.onLine) {
      setSubmitError('İnternet bağlantısı yok. Bağlantı geri geldiğinde tekrar gönderebilirsiniz.');
      return;
    }
    const flight = isLetter ? new AbortController() : null;
    paperFlight.current = flight;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        fullName,
        phone,
        email,
        eventType,
        selectedDate: selectedDate ? selectedDate.toISOString() : null,
        formattedDate: selectedDate ? formatDisplayDate(selectedDate) : 'Tarih seçilmedi',
        timeSlot,
        guestCount,
        notes,
      };
      const body = JSON.stringify(payload);
      if (retry.current?.body !== body) {
        retry.current = { body, key: crypto.randomUUID() };
      }

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': retry.current.key },
        body: JSON.stringify({
          ...payload,
          _hp_website: hpWebsite,
          _form_loaded_at: formLoadedAtRef.current,
        }),
      });
      const result = await response.json().catch(() => null);

      if (response.ok && result?.accepted === true && typeof result.id === 'string' &&
          ['sent', 'pending', 'failed'].includes(result.notification)) {
        accepted.current = true;
        clearDraft();
        let shown = false;
        const showReceipt = () => {
          if (shown || flight?.signal.aborted) return;
          shown = true;
          setReceipt(result);
          setSelectedPackageBadge(null);
        };
        if (flight && !flight.signal.aborted && paperRef.current &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setIsFolding(true);
          try {
            const { animatePaperPlane } = await import('@/components/ui/paper-plane');
            if (paperRef.current) await animatePaperPlane(paperRef.current, payload, flight.signal, showReceipt);
          } catch {
            // The saved request can be shown even if the optional animation cannot run.
          }
        }
        showReceipt();
      } else {
        setSubmitError(result?.error || 'Talebin kaydedildiğini doğrulayamadık. Tekrar deneyebilir veya bizi arayabilirsiniz.');
      }
    } catch {
      setSubmitError('Bağlantı kesildi ve talebin durumunu doğrulayamadık. Formu tekrar gönderebilirsiniz.');
    } finally {
      if (!flight?.signal.aborted) {
        paperFlight.current = null;
        setIsSubmitting(false);
        if (isLetter) setIsFolding(false);
      }
    }
  };

  // Reset Form
  const handleReset = () => {
    accepted.current = false;
    clearDraft();
    setSaved(false);
    setRestored(false);
    setConfirmClear(false);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setCalendarMonth(new Date());
    setIsCalendarOpen(false);
    setIsSelectOpen(false);
    setFullName('');
    setPhone('');
    setEmail('');
    setEventType(EVENT_TYPES[0]);
    setSelectedPackageBadge(null);
    setSelectedDate(null);
    setTimeSlot('aksam');
    setGuestCount(600);
    setDisplayGuestCount(600);
    setIsSliderAnimated(true);
    setNotes('');
    setHpWebsite('');
    formLoadedAtRef.current = Date.now();
    setTouched({});
    setErrors({});
    setCurrentStep(1);
    setReceipt(null);
    retry.current = null;
    setSubmitError(null);

    requestAnimationFrame(() => document.getElementById('field-fullName')?.focus({ preventScroll: true }));
  };

  // Formatlı Seans ve Tarih Metinleri
  const timeSlotLabel =
    timeSlot === 'aksam' ? 'Akşam Seansı (19:00 – 23:00)' : 'Gündüz Seansı (12:00 – 16:00)';
  const formattedDateStr = selectedDate ? formatDisplayDate(selectedDate) : 'Tarih seçilmedi';

  // WhatsApp Message Text
  const whatsappText = encodeURIComponent(
    `Merhaba Köşk Düğün Salonu Yetkilisi,\n\nBen ${fullName}.\n` +
    `Organizasyon Türü: ${eventType}\n` +
    `Tahmini Tarih: ${formattedDateStr}\n` +
    `Zaman Dilimi: ${timeSlotLabel}\n` +
    `Davetli Sayısı: ${guestCount} Kişi\n` +
    `Özel İstek / Notlar: ${notes || 'Belirtilmedi'}\n\n` +
    `Web siteniz üzerinden keşif randevusu ve salon teklifi almak istiyorum.`
  );

  // SUCCESS STATE (On-Page Receipt Card)
  if (receipt) {
    return (
      <div
        key={isLetter ? 'letter-receipt' : undefined}
        className={`${styles.successCard}${isLetter ? ` ${styles.letterReceipt}` : ''}`}
        id="booking-receipt-card"
      >
        <header className={styles.successHeader}>
          <div className={styles.successIconWrapper}>
            {isLetter ? <Check size={21} strokeWidth={1.7} aria-hidden="true" /> : <CheckCircle2 size={24} aria-hidden="true" />}
          </div>
          <h2 ref={receiptHeading} tabIndex={-1} className={styles.successTitle}>Talebiniz alındı</h2>
        </header>
        <p className={styles.successSubtitle}>
          {receipt.notification === 'sent' ? (
            <><strong>{fullName}</strong>, {isLetter ? 'randevu ve teklif talebiniz Köşk Düğün Salonu’na iletildi.' : 'talebiniz kaydedildi ve işletmeye bildirildi.'}</>
          ) : receipt.notification === 'pending' ? (
            <>Talebiniz kaydedildi. İşletmeye gönderilen bildirimin durumu henüz kesinleşmedi.</>
          ) : (
            <>Talebiniz kaydedildi. E-posta bildirimi iletilemedi. Hızlı dönüş için bizi arayabilir veya WhatsApp’tan yazabilirsiniz.</>
          )}
        </p>

        {/* Receipt Box */}
        <div className={styles.receiptBox}>
          <div className={styles.receiptTitle}>Kayıt Özeti</div>
          <dl className={styles.receiptGrid}>
            <div>
              <dt className={styles.receiptLabel}>Organizasyon Türü</dt>
              <dd className={styles.receiptValue}>{eventType}</dd>
            </div>
            <div>
              <dt className={styles.receiptLabel}>Tarih & Seans</dt>
              <dd className={styles.receiptValue}>
                {formattedDateStr} · {timeSlot === 'aksam' ? 'Akşam (19:00 - 23:00)' : 'Gündüz (12:00 - 16:00)'}
              </dd>
            </div>
            <div>
              <dt className={styles.receiptLabel}>Davetli Sayısı</dt>
              <dd className={styles.receiptValue}>{guestCount} Kişi</dd>
            </div>
            <div>
              <dt className={styles.receiptLabel}>İletişim Numarası</dt>
              <dd className={styles.receiptValue}>{phone}</dd>
            </div>
          </dl>
        </div>

        <div className={styles.receiptActions}>
          <a
            href={`https://wa.me/905382969079?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-enquiry"
            id="whatsapp-receipt-action-btn"
          >
            <MessageSquare size={17} aria-hidden="true" />
            Bilgileri WhatsApp ile ilet
          </a>
          <button type="button" onClick={handleReset} className={styles.resetBtn} id="booking-form-reset-btn">
            <RotateCcw size={17} aria-hidden="true" />
            Yeni randevu talebi
          </button>
        </div>
      </div>
    );
  }

  // ACTIVE MULTI-STEP FORM
  return (
    <div
      key={isLetter ? 'letter-form' : undefined}
      ref={isLetter ? paperRef : undefined}
      className={`${styles.formContainer}${isLetter ? ` ${styles.letterPaper}` : ''}`}
      onKeyDown={event => {
        if (currentStep === 1 && event.key === 'Enter' && !event.nativeEvent.isComposing && event.target instanceof HTMLInputElement) {
          event.preventDefault();
          handleProceedToStep2();
        }
      }}
      id="concierge-booking-form"
    >
      {/* Header */}
      <header className={styles.formHeader}>
        {isLetter && (
          <div className={styles.letterAddress}>
            <span>Alıcı · Köşk Düğün Salonu</span>
            <span className={styles.letterStamp} aria-hidden="true">
              <Send size={21} strokeWidth={1.5} />
            </span>
          </div>
        )}
        <h2 className={styles.formTitle}>Randevu ve teklif talebi</h2>
        <div className={styles.draft}>
          <span role="status">
            {confirmClear ? 'Taslak silinsin mi?' : restored && saved ? 'Taslağınız geri yüklendi.'
              : saved ? 'Bu sekmede 30 dk saklanır.' : 'Salon ziyareti veya davetiniz için bir talep oluşturun.'}
          </span>
          {saved && (confirmClear ? (
            <span>
              <button type="button" onClick={() => setConfirmClear(false)}>Vazgeç</button>
              <button type="button" disabled={isSubmitting} onClick={handleReset}>Sil</button>
            </span>
          ) : (
            <button type="button" disabled={isSubmitting} onClick={() => setConfirmClear(true)}>Taslağı sil</button>
          ))}
        </div>
        {selectedPackageBadge && (
          <div className={styles.selectedPackageAlert}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <CheckCircle2 size={15} style={{ color: 'var(--color-champagne, #B8956E)' }} />
              <span>
                Seçilen davet türü: <strong>{selectedPackageBadge}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPackageBadge(null)}
              className={styles.dismissBadgeBtn}
              aria-label="Davet türü bildirimini kapat"
              title="Kapat"
            >
              <X size={13} />
            </button>
          </div>
        )}
      </header>

      {/* Spam Bot Tuzağı (Honeypot) - İnsanlar görmez, botlar doldurur */}
      <div className={styles.hpField} aria-hidden="true">
        <label htmlFor="field-hp-website">Lütfen bu alanı boş bırakın</label>
        <input
          type="text"
          id="field-hp-website"
          name="_hp_website"
          value={hpWebsite}
          onChange={(e) => setHpWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <ol className={styles.stepsList} aria-label="Talep adımları" role="list">
        {BOOKING_STEPS.map(({ label }, index) => {
          const step = index + 1;
          const completed = step < currentStep;
          return (
            <li
              key={label}
              className={styles.stepItem}
              aria-current={step === currentStep ? 'step' : undefined}
              data-completed={completed || undefined}
            >
              <span className={styles.stepBadge} aria-hidden="true">
                {completed ? <Check size={15} strokeWidth={2.5} /> : step}
              </span>
              {label}
              {completed && <span className={styles.visuallyHidden}> tamamlandı</span>}
            </li>
          );
        })}
      </ol>
      {!isLetter && (
        <div className={styles.stepProgress} aria-hidden="true">
          <span style={{ transform: `scaleX(${currentStep / BOOKING_STEPS.length})` }} />
        </div>
      )}
      <h3 ref={stepHeading} tabIndex={-1} className={styles.stepHeading}>
        {activeStep.title}
      </h3>

      {/* STEP 1: İletişim Bilgileri */}
      {currentStep === 1 && (
        <div className={styles.stepContent} key="step-1">
          <div className={styles.contactFields}>
            {/* Ad Soyad */}
            <div className={`${styles.fieldGroup} ${styles.nameField}`}>
              <label htmlFor="field-fullName" className={styles.fieldLabel}>
                <span>
                  Adınız <span className={styles.reqStar}>*</span>
                </span>
              </label>
              <div className={`${styles.inputWrapper} ${styles.contactInput}`}>
                <UserRound size={17} className={styles.fieldIcon} aria-hidden="true" />
                <input
                  type="text"
                  id="field-fullName" aria-required="true"
                  aria-invalid={Boolean(touched.fullName && errors.fullName)}
                  aria-describedby={touched.fullName && errors.fullName ? 'error-fullName' : undefined}
                  name="fullName"
                  className={`${styles.textInput} ${touched.fullName && errors.fullName
                      ? styles.inputError
                      : touched.fullName && !errors.fullName && fullName
                        ? styles.inputValid
                        : ''
                    }`}
                  placeholder="Örn. Arda"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (touched.fullName) {
                      setErrors((prev) => ({
                        ...prev,
                        fullName: validateField('fullName', e.target.value),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('fullName', fullName)}
                  autoComplete="name"
                />
                {touched.fullName && !errors.fullName && fullName && (
                  <span className={styles.inputIconRight}>
                    <Check size={18} />
                  </span>
                )}
              </div>
              {touched.fullName && errors.fullName && (
                <div id="error-fullName" className={styles.errorMessage} role="alert">
                  <AlertCircle size={13} />
                  <span>{errors.fullName}</span>
                </div>
              )}
            </div>

            {/* Telefon */}
            <div className={styles.fieldGroup}>
              <label htmlFor="field-phone" className={styles.fieldLabel}>
                <span>
                  Telefon <span className={styles.reqStar}>*</span>
                </span>
              </label>
              <div className={`${styles.inputWrapper} ${styles.contactInput}`}>
                <Phone size={17} className={styles.fieldIcon} aria-hidden="true" />
                <input
                  type="tel"
                  id="field-phone" aria-required="true"
                  aria-invalid={Boolean(touched.phone && errors.phone)}
                  aria-describedby={touched.phone && errors.phone ? 'error-phone' : undefined}
                  name="phone"
                  className={`${styles.textInput} ${touched.phone && errors.phone
                      ? styles.inputError
                      : touched.phone && !errors.phone && phone
                        ? styles.inputValid
                        : ''
                    }`}
                  placeholder="0532 000 00 00"
                  value={phone}
                  onChange={handlePhoneChange}
                  onBlur={() => handleBlur('phone', phone)}
                  autoComplete="tel"
                />
                {touched.phone && !errors.phone && phone && (
                  <span className={styles.inputIconRight}>
                    <Check size={18} />
                  </span>
                )}
              </div>
              {touched.phone && errors.phone && (
                <div id="error-phone" className={styles.errorMessage} role="alert">
                  <AlertCircle size={13} />
                  <span>{errors.phone}</span>
                </div>
              )}
            </div>

            {/* E-posta (Opsiyonel) */}
            <div className={styles.fieldGroup}>
              <label htmlFor="field-email" className={styles.fieldLabel}>
                E-posta <span className={styles.optionalLabel}>İsteğe bağlı</span>
              </label>
              <div className={`${styles.inputWrapper} ${styles.contactInput}`}>
                <Mail size={17} className={styles.fieldIcon} aria-hidden="true" />
                <input
                  type="email"
                  id="field-email"
                  aria-invalid={Boolean(touched.email && errors.email)}
                  aria-describedby={touched.email && errors.email ? 'error-email' : undefined}
                  name="email"
                  className={`${styles.textInput} ${touched.email && errors.email
                      ? styles.inputError
                      : touched.email && !errors.email && email
                        ? styles.inputValid
                        : ''
                    }`}
                  placeholder="ornek@eposta.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (touched.email) {
                      setErrors((prev) => ({
                        ...prev,
                        email: validateField('email', e.target.value),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('email', email)}
                  autoComplete="email"
                  spellCheck={false}
                />
                {touched.email && !errors.email && email && (
                  <span className={styles.inputIconRight}>
                    <Check size={18} />
                  </span>
                )}
              </div>
              {touched.email && errors.email && (
                <div id="error-email" className={styles.errorMessage} role="alert">
                  <AlertCircle size={13} />
                  <span>{errors.email}</span>
                </div>
              )}
            </div>
          </div>

          {/* Step 1 Actions */}
          <div className={styles.stepActions}>
            <button
              type="button"
              className={styles.btnNext}
              onClick={handleProceedToStep2}
              id="step-1-next-btn"
            >
              <span>Davet bilgilerine geç</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Davet Detayları */}
      {currentStep === 2 && (
        <div className={styles.stepContent} key="step-2">
          <div className={styles.stepBody}>
            <div className={styles.fieldGridDouble}>
              {/* Organizasyon Türü (Custom Dropdown) */}
              <div className={styles.fieldGroup} ref={selectRef}
                onBlur={event => {
                  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsSelectOpen(false);
                }}>
                <label htmlFor="field-eventType" className={styles.fieldLabel}>
                  <span>
                    Organizasyon Türü <span className={styles.reqStar}>*</span>
                  </span>
                </label>
                <div className={styles.customSelectWrapper}>
                  <button
                    type="button"
                    id="field-eventType"
                    className={`${styles.selectTrigger} ${isSelectOpen ? styles.selectTriggerOpen : ''
                      }`}
                    onClick={() => {
                      setIsSelectOpen(!isSelectOpen);
                      setIsCalendarOpen(false);
                    }}
                    onKeyDown={event => {
                      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        setIsSelectOpen(true);
                      }
                    }}
                    aria-controls={isSelectOpen ? 'event-options' : undefined}
                    aria-label={`Organizasyon türü, ${eventType}`}
                    aria-haspopup="listbox"
                    aria-expanded={isSelectOpen}
                  >
                    <span>{eventType}</span>
                    <ChevronDown size={18} className={styles.selectChevron} />
                  </button>

                  {isSelectOpen && (
                    <div className={styles.dropdownMenu} role="listbox" id="event-options" aria-label="Organizasyon türü" onKeyDown={navigateOptions}>
                      {EVENT_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          role="option"
                          tabIndex={eventType === type ? 0 : -1}
                          aria-selected={eventType === type}
                          className={`${styles.dropdownOption} ${eventType === type ? styles.dropdownOptionSelected : ''
                            }`}
                          onClick={() => {
                            setEventType(type);
                            setSelectedPackageBadge(null);
                            closePopup('eventType');
                          }}
                        >
                          <span>{type}</span>
                          {eventType === type && (
                            <Check size={15} style={{ color: 'var(--color-champagne)' }} />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Tahmini Tarih (Bespoke Date Picker) */}
              <div className={styles.fieldGroup} ref={calendarRef}
                onBlur={event => {
                  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsCalendarOpen(false);
                }}>
                <label htmlFor="field-eventDate" className={styles.fieldLabel}>
                  <span>
                    Tahmini Tarih <span className={styles.reqStar}>*</span>
                  </span>
                </label>
                <div className={styles.datePickerWrapper}>
                  <button
                    type="button"
                    id="field-eventDate"
                    className={`${styles.dateTrigger} ${isCalendarOpen ? styles.dateTriggerOpen : ''
                      } ${touched.eventDate && errors.eventDate ? styles.inputError : ''}`}
                    onClick={() => {
                      if (!isCalendarOpen) {
                        const start = selectedDate && selectedDate >= today ? selectedDate : today;
                        setCalendarMonth(start);
                        setFocusedDay(start.getDate());
                        focusAfterMonthChange.current = true;
                      }
                      setIsCalendarOpen(!isCalendarOpen);
                      setIsSelectOpen(false);
                    }}
                    aria-label={`Tahmini tarih, ${selectedDate ? formatDisplayDate(selectedDate) : 'tarih seçin'}`}
                    aria-controls={isCalendarOpen ? 'event-calendar' : undefined}
                    aria-describedby={touched.eventDate && errors.eventDate ? 'error-eventDate' : undefined}
                    aria-haspopup="dialog"
                    aria-expanded={isCalendarOpen}
                  >
                    <span style={{ color: selectedDate ? 'var(--color-anthracite)' : 'var(--color-text-muted)' }}>
                      {selectedDate ? formatDisplayDate(selectedDate) : 'Tarih seçmek için tıklayın'}
                    </span>
                    <CalendarIcon size={18} className={styles.dateIcon} />
                  </button>

                  {touched.eventDate && errors.eventDate && (
                    <div id="error-eventDate" className={styles.errorMessage} role="alert">
                      <AlertCircle size={13} />
                      <span>{errors.eventDate}</span>
                    </div>
                  )}

                  {/* Calendar Popover */}
                  {isCalendarOpen && (
                    <div className={styles.calendarPopover} role="dialog" id="event-calendar" aria-label="Tahmini tarih seçimi" onKeyDown={navigateCalendar}>
                      <div className={styles.calendarHeader}>
                        <button
                          type="button"
                          className={styles.calendarNavBtn}
                          onClick={handlePrevMonth}
                          disabled={isPrevMonthDisabled()}
                          aria-label="Önceki ay"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <span className={styles.calendarMonthTitle} aria-live="polite">
                          {TURKISH_MONTHS[month]} {year}
                        </span>
                        <button
                          type="button"
                          className={styles.calendarNavBtn}
                          onClick={handleNextMonth}
                          aria-label="Sonraki ay"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>

                      <div className={styles.calendarWeekdays}>
                        {TURKISH_WEEKDAYS.map((wd) => (
                          <span key={wd} className={styles.weekdayLabel}>
                            {wd}
                          </span>
                        ))}
                      </div>

                      <div className={styles.calendarGrid}>
                        {Array.from({ length: startOffset }).map((_, i) => (
                          <div
                            key={`empty-${i}`}
                            className={styles.calendarDay}
                            style={{ pointerEvents: 'none' }}
                          />
                        ))}

                        {Array.from({ length: daysInMonth }).map((_, i) => {
                          const dayNum = i + 1;
                          const dateObj = new Date(year, month, dayNum);
                          const isPast = dateObj < today;
                          const isToday =
                            dateObj.getDate() === today.getDate() &&
                            dateObj.getMonth() === today.getMonth() &&
                            dateObj.getFullYear() === today.getFullYear();
                          const isSelected =
                            selectedDate !== null &&
                            dateObj.getDate() === selectedDate.getDate() &&
                            dateObj.getMonth() === selectedDate.getMonth() &&
                            dateObj.getFullYear() === selectedDate.getFullYear();

                          const dayOfWeek = dateObj.getDay();
                          const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;

                          return (
                            <button
                              key={`day-${dayNum}`}
                              type="button"
                              data-day={dayNum}
                              tabIndex={dayNum === Math.min(daysInMonth, Math.max(focusedDay, isPrevMonthDisabled() ? today.getDate() : 1)) ? 0 : -1}
                              aria-current={isToday ? 'date' : undefined}
                              disabled={isPast}
                              aria-pressed={isSelected}
                              aria-label={formatDisplayDate(dateObj)}
                              className={`${styles.calendarDay} ${isPast ? styles.dayDisabled : ''
                                } ${isToday ? styles.dayToday : ''} ${isSelected ? styles.daySelected : ''
                                } ${isWeekend ? styles.dayWeekend : ''}`}
                              onClick={() => handleSelectDate(dayNum)}
                            >
                              <span>{dayNum}</span>
                              {isWeekend && !isPast && (
                                <span className={styles.dayWeekendIndicator} />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className={styles.calendarFooter}>
                        <span>Noktalı günler: Hafta sonu</span>
                        <span>Geçmiş tarihler kapalı</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Davet Seansı Seçici (Kompakt ve Sade) */}
            <div className={styles.fieldGroup}>
              <span className={styles.fieldLabel} id="booking-session-label">
                <span>
                  Davet Seansı <span className={styles.reqStar}>*</span>
                </span>
              </span>

              <div className={styles.segmentedControl} role="group" aria-labelledby="booking-session-label">
                <button
                  type="button"
                  id="time-slot-gunduz"
                  aria-pressed={timeSlot === 'gunduz'}
                  className={`${styles.segmentBtn} ${
                    timeSlot === 'gunduz' ? styles.segmentBtnActive : ''
                  }`}
                  onClick={() => setTimeSlot('gunduz')}
                >
                  <Sun size={16} className={styles.segmentIconSun} aria-hidden="true" />
                  <span className={styles.segmentText}>
                    <span>Gündüz</span> <span className={styles.segmentHours}>12:00 – 16:00</span>
                  </span>
                </button>

                <button
                  type="button"
                  id="time-slot-aksam"
                  aria-pressed={timeSlot === 'aksam'}
                  className={`${styles.segmentBtn} ${
                    timeSlot === 'aksam' ? styles.segmentBtnActive : ''
                  }`}
                  onClick={() => setTimeSlot('aksam')}
                >
                  <Moon size={16} className={styles.segmentIconMoon} aria-hidden="true" />
                  <span className={styles.segmentText}>
                    <span>Akşam</span> <span className={styles.segmentHours}>19:00 – 23:00</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Davetli Sayısı Seçici (Kompakt, Sade & Lüks) */}
            <div className={styles.fieldGroup}>
              <div className={styles.sliderCompactCard}>
                <div className={styles.guestCountHeader}>
                  <label className={styles.fieldLabelNoMargin} htmlFor="field-guestCount">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Users size={16} style={{ color: 'var(--color-champagne)' }} />
                      <span>Tahmini Davetli Sayısı</span>
                    </span>
                  </label>

                  {/* Kompakt Hızlı Stepper & Değer Göstergesi */}
                  <div className={styles.guestStepper}>
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      onClick={() => animateToGuestCount(guestCount - 25)}
                      aria-label="25 kişi azalt"
                      title="25 kişi azalt"
                    >
                      −
                    </button>
                    <div className={styles.stepperValue}>
                      <strong>{displayGuestCount}</strong>
                      <span>Kişi</span>
                    </div>
                    <button
                      type="button"
                      className={styles.stepperBtn}
                      onClick={() => animateToGuestCount(guestCount + 25)}
                      aria-label="25 kişi artır"
                      title="25 kişi artır"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Range Slider Track & Animasyonlu Çubuk / Başlık */}
                <div
                  className={`${styles.sliderTrackWrapper} ${
                    isSliderAnimated ? styles.sliderAnimated : ''
                  }`}
                >
                  <div className={styles.sliderTrackBg}>
                    <div
                      className={styles.rangeFillBar}
                      style={{
                        transform: `scaleX(${(guestCount - 100) / 900})`,
                      }}
                    />
                    <div className={styles.thumbPosition} aria-hidden="true"
                      style={{ transform: `translateX(${((guestCount - 100) / 900) * 100}%)` }}>
                      <div className={styles.sliderCustomThumb} />
                    </div>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1000}
                    step={25}
                    value={guestCount}
                    onPointerDown={() => setIsSliderAnimated(false)}
                    onTouchStart={() => setIsSliderAnimated(false)}
                    onMouseDown={() => setIsSliderAnimated(false)}
                    onChange={(e) => handleRangeInput(Number(e.target.value))}
                    className={styles.rangeInputInvisible}
                    id="field-guestCount"
                    aria-label="Tahmini davetli sayısı seçici"
                  />
                </div>

                {/* Tek Satır Kompakt Hızlı Seçim Butonları (Akışkan Geçişli) */}
                <div className={styles.guestPresetRow}>
                  {[
                    { count: 300, label: '300 Kişi' },
                    { count: 500, label: '500 Kişi' },
                    { count: 800, label: '800 Kişi' },
                    { count: 1000, label: '1.000 Kişi' },
                  ].map((preset) => (
                    <button
                      key={preset.count}
                      type="button"
                      className={`${styles.guestPresetBtn} ${
                        guestCount === preset.count ? styles.guestPresetBtnActive : ''
                      }`}
                      aria-pressed={guestCount === preset.count}
                      onClick={() => animateToGuestCount(preset.count)}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 Actions */}
          <div className={styles.stepActions}>
            <button
              type="button"
              className={styles.btnBack}
              onClick={() => setCurrentStep(1)}
              id="step-2-back-btn"
            >
              <ChevronLeft size={16} />
              <span>Geri</span>
            </button>
            <button
              type="button"
              className={styles.btnNext}
              onClick={handleProceedToStep3}
              id="step-2-next-btn"
            >
              <span>Özeti incele</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Notlar & Onay */}
      {currentStep === 3 && (
        <form onSubmit={handleSubmit} className={styles.stepContent} key="step-3">
          <div className={styles.stepBody}>
            {/* Özel İstekler Textarea */}
            <div className={styles.fieldGroup}>
              <label htmlFor="field-notes" className={styles.fieldLabel}>
                <span>Özel İstekleriniz ve Notlarınız (Opsiyonel)</span>
              </label>
              <div className={styles.textareaWrapper}>
                <textarea
                  id="field-notes"
                  name="notes"
                  className={styles.autoTextarea}
                  placeholder="Yemek menüsü tercihi, müzik/orkestra beklentisi veya sormak istediğiniz diğer detaylar..."
                  value={notes}
                  maxLength={500}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <span className={styles.textareaCounter}>{notes.length} / 500</span>
              </div>
            </div>

            {/* Özet Önizleme Kartı */}
            <div className={styles.stepPreviewCard}>
              <div className={styles.previewTitle}>Talep Özeti</div>
              <div className={styles.previewGrid}>
                <div className={styles.previewItem}>
                  <span className={styles.previewLabel}>İsim & Telefon</span>
                  <span className={styles.previewValue}>
                    {fullName} ({phone})
                  </span>
                </div>
                <div className={styles.previewItem}>
                  <span className={styles.previewLabel}>Organizasyon & Kapasite</span>
                  <span className={styles.previewValue}>
                    {eventType} · {guestCount} Kişi
                  </span>
                </div>
                <div className={`${styles.previewItem} ${styles.previewDate}`}>
                  <span className={styles.previewLabel}>Seçilen Tarih & Seans</span>
                  <span className={styles.previewValue}>
                    {formattedDateStr} · {timeSlot === 'aksam' ? '🌙 Akşam Seansı (19:00 – 23:00)' : '☀️ Gündüz Seansı (12:00 – 16:00)'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Hata Durumu Bildirimi */}
          {submitError && (
            <div className={styles.submitErrorAlert} role="alert" id="booking-submit-error">
              <AlertCircle size={20} className={styles.submitErrorIcon} />
              <div className={styles.submitErrorText}>
                <p>{submitError}</p>
                <div className={styles.submitErrorActions}>
                  <a href="tel:+905382969079">0538 296 90 79</a>
                  <a href="https://wa.me/905382969079" target="_blank" rel="noopener noreferrer">WhatsApp</a>
                </div>
              </div>
            </div>
          )}

          {/* Step 3 Actions */}
          <div className={styles.stepActions}>
            <button
              type="button"
              className={styles.btnBack}
              onClick={() => setCurrentStep(2)}
              id="step-3-back-btn"
              disabled={isLetter && isSubmitting}
            >
              <ChevronLeft size={16} />
              <span>Geri</span>
            </button>
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting}
              id="concierge-submit-btn"
            >
              {isSubmitting ? (
                <>
                  <span className={styles.btnSpinner} />
                  <span role={isLetter ? 'status' : undefined}>
                    {isFolding ? 'Mektubunuz yola çıkıyor…' : 'Talebiniz kaydediliyor…'}
                  </span>
                </>
              ) : (
                <>
                  <span>{isLetter ? 'Katla ve gönder' : 'Talebi gönder'}</span>
                  {isLetter ? <Send size={18} aria-hidden="true" /> : <Check size={18} />}
                </>
              )}
            </button>
          </div>
        </form>
      )}
      <Link href="/gizlilik" target="_blank" rel="noopener noreferrer" className={styles.privacyLink}>
        Kişisel veri aydınlatma metni
      </Link>
    </div>
  );
}
