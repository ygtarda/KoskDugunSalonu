const MAX_BODY_BYTES = 8192;
const BODY_DEADLINE_MS = 3000;

export class ContactBodyError extends Error {
  constructor(public readonly status: 400 | 408 | 413, message: string) {
    super(message);
  }
}

export async function readContactBody(request: Request): Promise<unknown> {
  const tooLarge = () => new ContactBodyError(413, 'Form verisi izin verilen boyutu aşıyor.');
  if (Number(request.headers.get('Content-Length')) > MAX_BODY_BYTES) throw tooLarge();

  const reader = request.body?.getReader();
  if (!reader) throw new ContactBodyError(400, 'Geçersiz form verisi.');

  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new ContactBodyError(408, 'Form verisi alınırken zaman aşımı oluştu.')), BODY_DEADLINE_MS);
  });

  const buffer = new Uint8Array(MAX_BODY_BYTES);
  let length = 0;
  let complete = false;
  try {
    while (true) {
      const part = await Promise.race([reader.read(), deadline]);
      if (part.done) {
        complete = true;
        break;
      }

      if (length + part.value.length > MAX_BODY_BYTES) throw tooLarge();
      buffer.set(part.value, length);
      length += part.value.length;
    }

    return JSON.parse(new TextDecoder().decode(buffer.subarray(0, length)));
  } finally {
    clearTimeout(timer);
    if (!complete) void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
