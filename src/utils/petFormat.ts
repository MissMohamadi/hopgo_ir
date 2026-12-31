import { toPersianDigits } from '@/src/utils/format';

export function formatPetAge(ageMonths: number): string {
  const safeMonths = Math.max(0, Math.round(ageMonths));
  const years = Math.floor(safeMonths / 12);
  const months = safeMonths % 12;

  if (years === 0) {
    return `${toPersianDigits(months)} ماهه`;
  }
  if (months === 0) {
    return `${toPersianDigits(years)} ساله`;
  }
  return `${toPersianDigits(years)} سال و ${toPersianDigits(months)} ماه`;
}

export function formatWeightKg(weightKg: number): string {
  const formatted = Number.isInteger(weightKg) ? String(weightKg) : weightKg.toFixed(1);
  return `${toPersianDigits(formatted.replace('.', '٫'))} کیلوگرم`;
}
