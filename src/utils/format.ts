const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const ARABIC_DIGIT_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

export function toEnglishDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (char) => ARABIC_DIGIT_MAP[char] ?? char);
}

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatToman(amount: number): string {
  const formatted = new Intl.NumberFormat('fa-IR').format(Math.max(0, Math.round(amount)));
  return `${formatted} تومان`;
}

export function formatJalaliDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const parsed = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  }).format(parsed);
}

export function isValidIranMobile(raw: string): boolean {
  const normalized = toEnglishDigits(raw).trim();
  return /^09\d{9}$/.test(normalized);
}

export function normalizeIranMobile(raw: string): string {
  return toEnglishDigits(raw).replace(/\D/g, '').slice(0, 11);
}
