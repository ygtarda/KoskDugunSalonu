const namePattern = new RegExp(String.raw`^(?:\p{L}\p{M}*)+(?: +(?:\p{L}\p{M}*)+)*$`, 'u');

export function getBookingNameError(value: string): string {
  const name = value.trim();
  if (!name) return 'Lütfen adınızı yazın.';
  return namePattern.test(name) ? '' : 'Ad alanında yalnızca harf ve boşluk kullanın.';
}
