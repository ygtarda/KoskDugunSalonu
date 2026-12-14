import { bookingEventTypes } from './contact-contract';

export interface Draft {
  fullName: string;
  phone: string;
  email: string;
  eventType: string;
  day: number | null;
  timeSlot: 'aksam' | 'gunduz';
  guestCount: number;
  notes: string;
  step: number;
}

const key = 'kosk:booking:v1';
const lifetime = 30 * 60 * 1000;
let expiry: number | undefined;

export function clearDraft() {
  window.clearTimeout(expiry);
  try { sessionStorage.removeItem(key); } catch { /* Storage may be disabled. */ }
}

export function readDraft(): { draft: Draft; expires: number } | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { expires, draft: d } = JSON.parse(raw);
    if (Number.isFinite(expires) && expires > Date.now() && expires <= Date.now() + lifetime &&
        [d.fullName, d.phone, d.email, d.notes].every(value => typeof value === 'string') &&
        bookingEventTypes.includes(d.eventType) && ['aksam', 'gunduz'].includes(d.timeSlot) &&
        Number.isInteger(d.guestCount) && d.guestCount >= 100 && d.guestCount <= 1000 &&
        (d.day === null || (Number.isFinite(d.day) && Number.isFinite(new Date(d.day).getTime()))) &&
        [1, 2, 3].includes(d.step)) return { draft: d, expires };
  } catch { /* Corrupt or unavailable storage must not block the form. */ }
  clearDraft();
  return null;
}

export function saveDraft(draft: Draft, expires = Date.now() + lifetime) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ expires, draft }));
    window.clearTimeout(expiry);
    expiry = window.setTimeout(clearDraft, Math.max(0, expires - Date.now()));
    return true;
  } catch {
    clearDraft();
    return false;
  }
}
