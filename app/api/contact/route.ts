import { getBookingNameError } from '@/lib/booking-name';
import { NextResponse } from 'next/server';
import { sendNotificationEmail } from '@/lib/email';
import { claimSubmissionEmail, saveSubmission, updateSubmissionAlertStatus, updateSubmissionEmailStatus } from '@/lib/submissions';
import { alertContactDeliveryFailure } from '@/lib/contact-alert';
import { ContactBodyError, readContactBody } from '@/lib/contact-request';
import { bookingEventTypes, type BookingPayload, type BookingReceipt } from '@/lib/contact-contract';
import { checkRateLimit, evaluateSpamSignals, sanitizeString } from '@/lib/spam-protection';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function detailRow(label: string, value: string): string {
  return `<tr>
    <th scope="row" width="38%" align="left" valign="top" style="width:38%;padding:10px 10px 10px 0;border-bottom:1px solid #E7DFD6;font-size:13px;line-height:21px;font-weight:normal;color:#60534F;">${label}</th>
    <td valign="top" style="padding:10px 0;border-bottom:1px solid #E7DFD6;font-size:15px;line-height:21px;font-weight:bold;color:#302824;overflow-wrap:anywhere;word-wrap:break-word;">${value}</td>
  </tr>`;
}

function generateBookingEmailHtml(data: BookingPayload, isPreview = false): string {
  const isAksam = data.timeSlot === 'aksam';
  const timeSlotTitle = isAksam ? 'Akşam Seansı' : 'Gündüz Seansı';
  const timeSlotHours = isAksam ? '19:00 – 23:00' : '12:00 – 16:00';

  const cleanPhone = data.phone.replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('0') ? '9' + cleanPhone : cleanPhone.startsWith('90') ? cleanPhone : '90' + cleanPhone;
  const whatsappUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(
    `Merhaba Sayın ${data.fullName}, Köşk Düğün Salonu'na web sitemiz üzerinden ilettiğiniz ${data.eventType} randevu ve teklif talebinizle ilgili ulaşıyoruz.`
  )}`;

  const submissionDate = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Istanbul',
  }).format(new Date());

  const logoSrc = isPreview ? '/kosk_logo.webp' : 'cid:kosk_logo';
  const fullName = escapeHtml(data.fullName);
  const eventType = escapeHtml(data.eventType);
  const requestedDate = escapeHtml(data.formattedDate || 'Belirtilmedi');
  const phone = `<a href="tel:${cleanPhone}" style="color:#2C2826;text-decoration:underline;">${escapeHtml(data.phone)}</a>`;
  const email = data.email
    ? `<a href="mailto:${escapeHtml(data.email)}" style="color:#2C2826;text-decoration:underline;">${escapeHtml(data.email)}</a>`
    : 'Belirtilmedi';
  const notes = data.notes?.trim();
  const noteBody = notes ? escapeHtml(notes).replace(/\r\n|\r|\n/g, '<br>') : 'Misafir tarafından ek not girilmedi.';
  const headingStyle = "margin:0 0 6px;font-size:17px;line-height:24px;font-weight:bold;color:#542F39;";

  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Yeni Randevu ve Teklif Talebi</title>
  <style>
    @media only screen and (max-width: 520px) {
      .outer { padding: 12px 8px !important; }
      .inset { padding-left: 20px !important; padding-right: 20px !important; }
      .title { font-size: 28px !important; line-height: 34px !important; }
    }
    @media only screen and (max-width: 360px) {
      .action { display: block !important; }
      .action-first { padding: 0 0 8px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#F4F1EC;">
  <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;">
    Yeni talep: ${fullName} — ${eventType}, ${requestedDate}, ${timeSlotTitle} (${timeSlotHours})
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F4F1EC" style="background-color:#F4F1EC;">
    <tr>
      <td class="outer" align="center" style="padding:32px 12px;">
        <!--[if mso]><table role="presentation" width="620" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FFFFFF" style="width:100%;max-width:620px;table-layout:fixed;background-color:#FFFFFF;border:1px solid #E7DFD6;font-family:Arial,sans-serif;">
          <tr>
            <td class="inset" align="center" bgcolor="#FFFCF8" style="padding:22px 38px 21px;background-color:#FFFCF8;border-top:3px solid #8D6571;border-bottom:1px solid #E7DFD6;">
              <img src="${logoSrc}" alt="Köşk Düğün Salonu logosu" width="64" height="64" style="display:block;margin:0 auto 8px;width:64px;height:64px;border:0;border-radius:50%;background-color:#FFFFFF;color:#302824;font-size:10px;">
              <p style="margin:0;color:#542F39;font-size:15px;line-height:21px;font-weight:bold;">Köşk Düğün Salonu</p>
              <p style="margin:2px 0 14px;color:#60534F;font-size:13px;line-height:19px;">Polatlı / Ankara</p>
              <table role="presentation" align="center" width="36" cellpadding="0" cellspacing="0" style="margin:0 auto 12px;"><tr><td height="1" bgcolor="#B69276" style="font-size:0;line-height:0;">&nbsp;</td></tr></table>
              <h1 class="title" style="margin:0;color:#542F39;font-family:Georgia,serif;font-size:34px;line-height:40px;font-weight:normal;">Yeni Randevu ve Teklif Talebi</h1>
              <p style="margin:9px 0 0;color:#60534F;font-size:13px;line-height:20px;">Yönetim bildirimi · ${submissionDate}</p>
              <p style="margin:3px 0 0;color:#60534F;font-size:13px;line-height:20px;">Kaynak: Web sitesi Keşif Randevusu ve Teklif Formu</p>
            </td>
          </tr>
          <tr>
            <td class="inset" style="padding:20px 38px 0;">
              <h2 style="${headingStyle}">Organizasyon ve seans</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#F5EDF0" style="margin:10px 0 5px;background-color:#F5EDF0;border:1px solid #E8D8DD;border-radius:8px;table-layout:fixed;">
                <tr>
                  <td valign="top" style="padding:13px 9px 13px 12px;overflow-wrap:anywhere;word-wrap:break-word;">
                    <div style="font-size:13px;line-height:19px;color:#60534F;">Talep edilen tarih</div>
                    <div style="margin-top:3px;font-size:15px;line-height:21px;font-weight:bold;color:#542F39;">${requestedDate}</div>
                  </td>
                  <td valign="top" style="padding:13px 9px 13px 12px;border-left:1px solid #E8D8DD;">
                    <div style="font-size:13px;line-height:19px;color:#60534F;">Seans ve saat</div>
                    <div style="margin-top:3px;font-size:15px;line-height:21px;font-weight:bold;color:#542F39;">${timeSlotTitle}</div>
                    <div style="font-size:14px;line-height:20px;color:#60534F;">${timeSlotHours}</div>
                  </td>
                </tr>
              </table>
              <table aria-label="Organizasyon bilgileri" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;">
                ${detailRow('Organizasyon türü', eventType)}
                ${detailRow('Davetli sayısı', `${data.guestCount} kişi`)}
              </table>
            </td>
          </tr>
          <tr>
            <td class="inset" style="padding:20px 38px 0;">
              <h2 style="${headingStyle}">Misafir iletişimi</h2>
              <table aria-label="Misafir iletişim bilgileri" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;">
                ${detailRow('Ad soyad', fullName)}
                ${detailRow('Telefon numarası', phone)}
                ${detailRow('E-posta adresi', email)}
              </table>
              <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:16px auto 0;">
                <tr>
                  <td class="action action-first" align="center" style="padding-right:8px;">
                    <a href="tel:${cleanPhone}" style="display:inline-block;width:140px;padding:7px 0;text-align:center;mso-padding-alt:0;border:1px solid #542F39;border-radius:6px;background-color:#542F39;color:#FFFFFF;text-decoration:none;font-size:13px;line-height:20px;font-weight:bold;">Misafiri ara</a>
                  </td>
                  <td class="action" align="center">
                    <a href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;width:140px;padding:7px 0;text-align:center;mso-padding-alt:0;border:1px solid #A17C85;border-radius:6px;background-color:#FFFFFF;color:#542F39;text-decoration:none;font-size:13px;line-height:20px;font-weight:bold;">WhatsApp’tan yaz</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="inset" style="padding:20px 38px 24px;">
              <h2 style="${headingStyle}">Misafir notu ve özel istekler</h2>
              <div style="margin-top:10px;padding:13px 16px;border-left:3px solid #A17C85;background-color:#F7F3ED;color:#2C2826;font-size:15px;line-height:24px;overflow-wrap:anywhere;word-wrap:break-word;">${noteBody}</div>
            </td>
          </tr>
          <tr>
            <td class="inset" bgcolor="#F7F3ED" style="padding:22px 38px;border-top:1px solid #E7DFD6;background-color:#F7F3ED;color:#5E534A;font-size:13px;line-height:21px;">
              <strong style="color:#2C2826;font-size:14px;">Köşk Düğün Salonu Polatlı</strong><br>
              Gülveren, Kutluhan Sk. No: 2/2, 06960 Polatlı / Ankara<br>
              <a href="tel:+905382969079" style="color:#2C2826;text-decoration:underline;">0538 296 90 79</a>
              <p style="margin:11px 0 0;">Bu e-posta koskdugunsalonu.com web sitesi randevu sistemi tarafından otomatik olarak oluşturulmuştur.</p>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// Client IP helper
function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}

// Geliştirme ortamında şablon önizlemesi
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  if (process.env.NODE_ENV !== 'development' || searchParams.has('action')) {
    return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  const sampleData: BookingPayload = {
    fullName: searchParams.get('ad') || 'Selin & Emre Yılmaz',
    phone: searchParams.get('tel') || '0532 000 00 00',
    email: searchParams.get('email') || 'selin.yilmaz@example.com',
    eventType: searchParams.get('tur') || 'Düğün Daveti',
    formattedDate: searchParams.get('tarih') || '18 Temmuz 2026, Cumartesi',
    timeSlot: (searchParams.get('seans') as 'aksam' | 'gunduz') || 'aksam',
    guestCount: Number(searchParams.get('kisi')) || 800,
    notes:
      searchParams.get('not') ||
      'Yemekli düğün seçeneğini ve sahne yerleşimini görüşmek istiyoruz.',
  };

  const html = generateBookingEmailHtml(sampleData, true);
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

function readText(value: unknown, limit: number): string {
  return typeof value === 'string' ? sanitizeString(value.slice(0, limit)) : '';
}

function receipt(id: string, notification: BookingReceipt['notification']) {
  return NextResponse.json<BookingReceipt>({ accepted: true, id, notification }, {
    status: 202,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: Request) {
  const key = request.headers.get('Idempotency-Key');
  if (!key || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) {
    return NextResponse.json({ error: 'Form oturumu doğrulanamadı. Sayfayı yenileyip tekrar deneyin.' }, { status: 400 });
  }

  let raw: unknown;
  try {
    raw = await readContactBody(request);
  } catch (error) {
    if (error instanceof ContactBodyError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: 'Geçersiz form verisi.' }, { status: 400 });
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return NextResponse.json({ error: 'Geçersiz form verisi.' }, { status: 400 });
  }

  const body = raw as Record<string, unknown>;
  const fullName = readText(body.fullName, 120);
  const phone = readText(body.phone, 32);
  const email = readText(body.email, 254);
  const eventType = bookingEventTypes.find((type) => type === body.eventType);
  const selectedDate = readText(body.selectedDate, 40);
  const formattedDate = readText(body.formattedDate, 80);
  const timeSlot = body.timeSlot;
  const guestCount = body.guestCount;
  const notes = readText(body.notes, 500);
  const spam = evaluateSpamSignals({
    _hp_website: readText(body._hp_website, 128),
    _form_loaded_at: typeof body._form_loaded_at === 'number' ? body._form_loaded_at : undefined,
    fullName: typeof body.fullName === 'string' ? body.fullName.slice(0, 120) : undefined,
    notes: typeof body.notes === 'string' ? body.notes.slice(0, 500) : undefined,
  });

  if (!checkRateLimit(getClientIp(request)).allowed) {
    return NextResponse.json({ error: 'Çok fazla istek gönderdiniz. Bir süre sonra tekrar deneyin veya bizi arayın.' }, { status: 429 });
  }

  if (spam.isSpam) {
    return NextResponse.json({ error: 'Form doğrulanamadı. Lütfen tekrar deneyin.' }, { status: 400 });
  }

  const nameError = getBookingNameError(fullName);
  if (nameError) return NextResponse.json({ error: nameError }, { status: 400 });

  if (!/^05\d{9}$/.test(phone.replace(/\D/g, '')) ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      !eventType || !selectedDate || Number.isNaN(Date.parse(selectedDate)) ||
      (timeSlot !== 'gunduz' && timeSlot !== 'aksam') ||
      typeof guestCount !== 'number' || !Number.isInteger(guestCount) || guestCount < 100 || guestCount > 1000) {
    return NextResponse.json({ error: 'Telefon, davet türü, tarih, seans ve davetli sayısını kontrol edin.' }, { status: 400 });
  }

  const payload: BookingPayload = { fullName, phone, email, eventType, selectedDate, formattedDate, timeSlot, guestCount, notes };

  let submission: Awaited<ReturnType<typeof saveSubmission>>;
  try {
    submission = await saveSubmission(key, payload);
  } catch {
    console.error('[Contact] Submission write failed');
    return NextResponse.json({
      code: 'STORAGE_UNAVAILABLE',
      error: 'Talebin kaydedildiğini doğrulayamadık. Tekrar deneyebilir veya bize telefonla ulaşabilirsiniz.',
    }, { status: 503 });
  }

  const { id, sameRequest, notification } = submission;
  if (!sameRequest) {
    return NextResponse.json({ error: 'Bu form oturumunda farklı bir talep kaydedilmiş. Yeni bir talep başlatın.' }, { status: 409 });
  }
  if (notification !== 'pending') return receipt(id, notification);

  try {
    if (!await claimSubmissionEmail(id)) return receipt(id, 'pending');
  } catch {
    console.error('[Contact] Could not start notification', { reference: id });
    await alertContactDeliveryFailure(id, 'database');
    return receipt(id, 'pending');
  }

  const subject = `Yeni randevu ve teklif talebi · ${id}`;
  let status: 'sent' | 'failed' = 'failed';
  let provider = 'none';
  try {
    const result = await sendNotificationEmail({
      to: process.env.CONTACT_RECEIVER_EMAIL || 'iletisim@koskdugunsalonu.com',
      replyTo: email || undefined,
      subject,
      html: generateBookingEmailHtml(payload),
      idempotencyKey: id,
    });
    provider = result.provider;
    if (result.success && provider !== 'none') status = 'sent';
  } catch {
    console.error('[Contact] Email provider threw', { reference: id });
  }

  try {
    await updateSubmissionEmailStatus(id, status, provider);
  } catch {
    console.error('[Contact] Could not save notification status', { reference: id });
  }

  if (status === 'failed') {
    const alertStatus = await alertContactDeliveryFailure(id, provider);
    try {
      await updateSubmissionAlertStatus(id, alertStatus);
    } catch {
      console.error('[Contact] Could not save alert status', { reference: id });
    }
  }

  return receipt(id, status);
}
