export async function alertContactDeliveryFailure(reference: string, provider: string) {
  const event = { event: 'contact_email_failed', reference, provider };
  console.error('[Contact] Notification failed', event);

  const webhook = process.env.CONTACT_ALERT_WEBHOOK_URL;
  if (!webhook) return 'unconfigured' as const;

  try {
    const url = new URL(webhook);
    if (url.protocol !== 'https:') return 'failed' as const;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...event,
        text: `Köşk Düğün Salonu: ${reference} numaralı talep kaydedildi ancak e-posta bildirimi gönderilemedi.`,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(4000),
    });

    if (response.ok) return 'sent' as const;
  } catch {
    // The stored request remains available if the alert channel is unavailable.
  }

  console.error('[Contact] Alert webhook failed', { reference });
  return 'failed' as const;
}
