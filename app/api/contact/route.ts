import { getBookingNameError } from '@/lib/booking-name';
import { NextResponse } from 'next/server';
import { sendNotificationEmail } from '@/lib/email';
import { saveSubmission, getAllSubmissions, updateSubmissionEmailStatus } from '@/lib/submissions';
import { checkRateLimit, evaluateSpamSignals, sanitizeString } from '@/lib/spam-protection';

interface BookingSubmissionPayload {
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

function generateBookingEmailHtml(data: BookingSubmissionPayload, isPreview = false): string {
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

  const logoSrc = isPreview ? '/kosk_logo.jpg' : 'cid:kosk_logo';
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

// GET: Önizleme veya kayıtlı başvuruları listeleme
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  // Veritabanı / Başvuru kayıtlarını listeleme (Doğrulama ve yönetim)
  if (searchParams.get('action') === 'submissions') {
    const list = await getAllSubmissions();
    return NextResponse.json({
      total: list.length,
      submissions: list,
    });
  }

  const sampleData: BookingSubmissionPayload = {
    fullName: searchParams.get('ad') || 'Selin & Emre Yılmaz',
    phone: searchParams.get('tel') || '0532 000 00 00',
    email: searchParams.get('email') || 'selin.yilmaz@example.com',
    eventType: searchParams.get('tur') || 'Düğün Daveti',
    formattedDate: searchParams.get('tarih') || '18 Temmuz 2026, Cumartesi',
    timeSlot: (searchParams.get('seans') as 'aksam' | 'gunduz') || 'aksam',
    guestCount: Number(searchParams.get('kisi')) || 800,
    notes:
      searchParams.get('not') ||
      'Yemekli menü seçenekleri (kavurma / tavuk) ve orkestra sahne yerleşimi hakkında görüşmek istiyoruz.',
  };

  const html = generateBookingEmailHtml(sampleData, true);
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
}

// POST: Form gönderimi, spam denetimi, kalıcı kayıt ve e-posta gönderimi
export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const userAgent = request.headers.get('user-agent') || 'Bilinmiyor';

    // 1. IP Tabanlı İstek Hız Sınırı (Rate Limiting: 10 dk içinde en fazla 6 istek)
    const rateLimit = checkRateLimit(clientIp);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'Çok fazla form gönderimi yapıldı. Lütfen biraz bekleyip tekrar deneyin veya doğrudan 0538 296 90 79 numaramızdan bize ulaşın.',
          code: 'RATE_LIMITED',
        },
        { status: 429 }
      );
    }

    const rawBody = await request.json();

    // 2. Girdi Temizleme (Sanitization - XSS & Script Injection Önleme)
    const sanitizedFullName = sanitizeString(rawBody.fullName);
    const sanitizedPhone = sanitizeString(rawBody.phone);
    const sanitizedEmail = sanitizeString(rawBody.email);
    const sanitizedEventType = sanitizeString(rawBody.eventType);
    const sanitizedNotes = sanitizeString(rawBody.notes);
    const timeSlot: 'aksam' | 'gunduz' = rawBody.timeSlot === 'gunduz' ? 'gunduz' : 'aksam';
    const guestCount = Math.max(100, Math.min(1000, Number(rawBody.guestCount) || 600));
    const formattedDate = sanitizeString(rawBody.formattedDate) || 'Tarih seçilmedi';
    const selectedDate = rawBody.selectedDate || null;

    // 3. Akıllı Bot & Spam Analizi (Honeypot + Zaman Kilidi + Script Koruması)
    const spamCheck = evaluateSpamSignals({
      _hp_website: rawBody._hp_website,
      _form_loaded_at: rawBody._form_loaded_at,
      fullName: rawBody.fullName,
      phone: rawBody.phone,
      notes: rawBody.notes,
    });

    if (spamCheck.isSpam) {
      console.warn(`🛡️ [Spam Bot Engellendi] IP: ${clientIp}, Neden: ${spamCheck.reason}`);
      // Bot kaydını sisteme güvenle 'spam_blocked' olarak kaydet
      await saveSubmission({
        fullName: sanitizedFullName || 'Bot Submission',
        phone: sanitizedPhone || 'N/A',
        email: sanitizedEmail || null,
        eventType: sanitizedEventType || 'Spam',
        selectedDate,
        formattedDate,
        timeSlot,
        guestCount,
        notes: sanitizedNotes,
        ip: clientIp,
        userAgent,
        emailStatus: 'spam_blocked',
        emailProvider: 'none',
        isSpam: true,
        spamReason: spamCheck.reason,
      });

      // Botun filtrelemeyi fark edip algoritma değiştirmemesi için 200 dön (Sessiz Savunma)
      return NextResponse.json({
        success: true,
        message: 'Talebiniz başarıyla alındı.',
        isBotFiltered: true,
      });
    }

    // 4. Zorunlu Alan Doğrulaması
    if (!sanitizedFullName || !sanitizedPhone || !sanitizedEventType) {
      return NextResponse.json(
        { error: 'Zorunlu alanlar eksik (Ad Soyad, Telefon veya Organizasyon Türü).' },
        { status: 400 }
      );
    }

    const nameError = getBookingNameError(typeof rawBody.fullName === 'string' ? rawBody.fullName : '');
    if (nameError) return NextResponse.json({ error: nameError }, { status: 400 });

    const payloadData: BookingSubmissionPayload = {
      fullName: sanitizedFullName,
      phone: sanitizedPhone,
      email: sanitizedEmail,
      eventType: sanitizedEventType,
      selectedDate,
      formattedDate,
      timeSlot,
      guestCount,
      notes: sanitizedNotes,
    };

    // 5. Veritabanına / JSON Depolamaya Kaydet (Lead Asla Kaybolmaz)
    const savedRecord = await saveSubmission({
      fullName: sanitizedFullName,
      phone: sanitizedPhone,
      email: sanitizedEmail || null,
      eventType: sanitizedEventType,
      selectedDate,
      formattedDate,
      timeSlot,
      guestCount,
      notes: sanitizedNotes,
      ip: clientIp,
      userAgent,
      emailStatus: 'simulated',
      emailProvider: 'none',
      isSpam: false,
      spamReason: null,
    });

    // 6. E-posta Gönderimi (Resend / SendGrid / SMTP / Mailpit)
    const isAksam = timeSlot === 'aksam';
    const seansMetin = isAksam ? 'Akşam (19:00-23:00)' : 'Gündüz (12:00-16:00)';
    const subject = `🔔 Yeni Talep: ${sanitizedFullName} — ${sanitizedEventType} (${formattedDate} · ${seansMetin})`;
    const emailHtml = generateBookingEmailHtml(payloadData, false);

    const emailResult = await sendNotificationEmail({
      to: process.env.CONTACT_RECEIVER_EMAIL || 'iletisim@koskdugunsalonu.com',
      replyTo: sanitizedEmail || undefined,
      subject,
      html: emailHtml,
    });

    // 7. Gönderim Sonucuna Göre Başvuru Kayıt Durumunu Güncelle
    const finalEmailStatus = emailResult.success
      ? (emailResult.provider === 'none' ? 'simulated' : 'sent')
      : 'failed';

    await updateSubmissionEmailStatus(savedRecord.id, {
      emailStatus: finalEmailStatus,
      emailProvider: emailResult.provider,
      emailError: emailResult.error || null,
    });

    return NextResponse.json({
      success: true,
      id: savedRecord.id,
      sent: emailResult.success && emailResult.provider !== 'none',
      provider: emailResult.provider,
      message: 'Talebiniz kaydedildi ve yönetime e-posta ile iletildi.',
    });
  } catch (error: any) {
    console.error('İletişim formu işleme hatası:', error);
    return NextResponse.json(
      { error: 'Talep iletilirken sunucu tarafında bir hata oluştu.' },
      { status: 500 }
    );
  }
}

