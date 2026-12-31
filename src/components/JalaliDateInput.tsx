import { ChevronDown } from 'lucide-react';
import { toPersianDigits } from '@/src/utils/format';
import {
  getJalaliMonthLength,
  gregorianToJalali,
  isoToJalali,
  JALALI_MONTH_NAMES,
  jalaliToIsoDate,
} from '@/src/utils/jalali';
import { cn } from '@/src/utils/cn';

interface JalaliDateInputProps {
  id?: string;
  label: string;
  valueIso: string;
  onChangeIso: (isoDate: string) => void;
  minYear?: number;
  maxYear?: number;
  className?: string;
}

export function JalaliDateInput({
  id,
  label,
  valueIso,
  onChangeIso,
  minYear,
  maxYear,
  className,
}: JalaliDateInputProps) {
  const now = new Date();
  const currentJalali = gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const parsed = valueIso ? isoToJalali(valueIso) : currentJalali;

  const startYear = minYear ?? currentJalali.jy - 10;
  const endYear = maxYear ?? currentJalali.jy + 3;
  const years: number[] = [];
  for (let y = endYear; y >= startYear; y--) {
    years.push(y);
  }

  const maxDay = getJalaliMonthLength(parsed.jy, parsed.jm);
  const days = Array.from({ length: maxDay }, (_, idx) => idx + 1);

  const emit = (jy: number, jm: number, jd: number) => {
    const safeDay = Math.min(jd, getJalaliMonthLength(jy, jm));
    onChangeIso(jalaliToIsoDate(jy, jm, safeDay));
  };

  const selectClass =
    'min-h-[46px] w-full appearance-none rounded-2xl border border-plum-800/15 bg-white ps-3 pe-8 text-[15px] font-medium text-plum-900 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream';

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-bold text-plum-900 dark:text-cream">
        {label}
      </label>
      <div className="grid grid-cols-3 gap-2">
        <div className="relative">
          <select
            id={id}
            aria-label={`${label} - روز`}
            value={Math.min(parsed.jd, maxDay)}
            onChange={(event) => emit(parsed.jy, parsed.jm, Number(event.target.value))}
            className={selectClass}
          >
            {days.map((d) => (
              <option key={d} value={d}>
                {toPersianDigits(d)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 end-2.5 h-4 w-4 -translate-y-1/2 text-plum-800/50 dark:text-cream/50"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <select
            aria-label={`${label} - ماه`}
            value={parsed.jm}
            onChange={(event) => emit(parsed.jy, Number(event.target.value), parsed.jd)}
            className={selectClass}
          >
            {JALALI_MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 end-2.5 h-4 w-4 -translate-y-1/2 text-plum-800/50 dark:text-cream/50"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <select
            aria-label={`${label} - سال`}
            value={parsed.jy}
            onChange={(event) => emit(Number(event.target.value), parsed.jm, parsed.jd)}
            className={selectClass}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {toPersianDigits(y)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 end-2.5 h-4 w-4 -translate-y-1/2 text-plum-800/50 dark:text-cream/50"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
