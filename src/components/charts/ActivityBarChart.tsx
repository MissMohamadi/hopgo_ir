import { toPersianDigits } from '@/src/utils/format';

export interface BarDatum {
  key: string;
  label: string;
  value: number;
}

interface ActivityBarChartProps {
  title: string;
  unit: string;
  data: BarDatum[];
}

export function ActivityBarChart({ title, unit, data }: ActivityBarChartProps) {
  const maxVal = Math.max(10, ...data.map((d) => d.value));

  return (
    <div className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-6 dark:border-cream/10">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">{title}</h3>
        <span className="text-xs font-bold text-mint-700 dark:text-mint-200">{unit}</span>
      </div>

      {data.length === 0 ? (
        <p className="py-8 text-center text-sm text-plum-800/65 dark:text-cream/65">
          هنوز فعالیتی برای نمایش نمودار ثبت نشده است.
        </p>
      ) : (
        <div dir="ltr">
        <svg viewBox="0 0 420 175" className="mt-4 w-full h-40" role="img" aria-label={title}>
          {data.map((bar, idx) => {
            const slotWidth = 380 / Math.max(1, data.length);
            const barWidth = Math.min(38, slotWidth * 0.62);
            const x = 20 + idx * slotWidth + (slotWidth - barWidth) / 2;
            const barH = Math.max(bar.value > 0 ? 8 : 2, (bar.value / maxVal) * 116);
            const y = 140 - barH;

            return (
              <g key={bar.key}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx="8"
                  fill={bar.value > 0 ? '#738D6E' : 'rgba(10,59,46,0.12)'}
                />
                {bar.value > 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    className="fill-plum-900 dark:fill-cream"
                  >
                    {toPersianDigits(bar.value)}
                  </text>
                )}
                <text
                  x={x + barWidth / 2}
                  y={162}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-plum-800/65 dark:fill-cream/65"
                >
                  {bar.label}
                </text>
              </g>
            );
          })}
        </svg>
        </div>
      )}
    </div>
  );
}
