export const bookingEventTypes = [
  'Düğün Daveti',
  'Kına Gecesi',
  'Nişan & Söz Töreni',
  'Sünnet Düğünü',
  'Mezuniyet Kutlaması',
  'Kurumsal Davet & Gala',
] as const;

export interface BookingPayload {
  fullName: string;
  phone: string;
  email?: string;
  eventType: string;
  selectedDate?: string | null;
  formattedDate?: string;
  timeSlot: 'aksam' | 'gunduz';
  guestCount: number;
  notes?: string;
}

export type NotificationStatus = 'pending' | 'sent' | 'failed';

export interface BookingReceipt {
  accepted: true;
  id: string;
  notification: NotificationStatus;
}
