import { useState } from 'react';
import { toPersianDigits } from '@/src/utils/format';

export interface ChartDatum {
  key: string;
  label: string;
  value: number;
}

interface HealthLineChartProps {
  title: string;
  unit: string;
  data: ChartDatum[];
  strokeColor?: string;
  fillColor?: string;
  emptyText?: string;
}

export function HealthLineChart({
  title,
  unit,
  data,
  strokeColor = '#738D6E',
  fillColor = '#738D6E',
  emptyText = 'هنوز داده‌ای در این بازه‌ی زمانی ثبت نشده است.',
}: HealthLineChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-6 dark:border-cream/10">
        <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">{title}</h3>
        <p className="mt-6 text-center text-sm text-plum-800/65 dark:text-cream/65 pb-4">
          {emptyText}
        </p>
      </div>
    );
  }

  const width = 460;
  const height = 190;
  const padX = 34;
  const padY = 26;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const values = data.map((d) => d.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = rawMax - rawMin || 1;
  const minVal = Math.max(0, rawMin - span * 0.18);
  const maxVal = rawMax + span * 0.18;
  const range = maxVal - minVal || 1;

  const points = data.map((d, idx) => {
    const x = data.length === 1 ? width / 2 : padX + (idx / (data.length - 1)) * plotW;
    const y = padY + plotH - ((d.value - minVal) / range) * plotH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length >= 2
      ? `${linePath} L ${points[points.length - 1]!.x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${points[0]!.x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  const activeDatum =
    selectedIndex !== null && points[selectedIndex]
      ? points[selectedIndex]
      : points[points.length - 1];

  const gradId = `hg-area-${title.replace(/\s+/g, '-')}`;

  return (
    <div className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-6 dark:border-cream/10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">{title}</h3>
        {activeDatum && (
          <p className="text-sm font-bold tabular-nums text-plum-900 dark:text-cream">
            {toPersianDigits(Number(activeDatum.value.toFixed(1)).toString().replace('.', '٫'))}{' '}
            <span className="text-xs font-medium text-plum-800/65 dark:text-cream/65">
              {unit} · {activeDatum.label}
            </span>
          </p>
        )}
      </div>

      <div dir="ltr">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-3 w-full h-44 sm:h-48 overflow-visible"
        role="img"
        aria-label={`نمودار ${title}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={fillColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={fillColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal guides */}
        {[0, 0.5, 1].map((ratio) => {
          const gy = padY + plotH * ratio;
          const labelVal = maxVal - range * ratio;
          return (
            <g key={ratio}>
              <line
                x1={padX}
                x2={width - padX}
                y1={gy}
                y2={gy}
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeDasharray="4 4"
              />
              <text
                x={padX - 6}
                y={gy + 4}
                textAnchor="end"
                fontSize="10"
                className="fill-plum-800/55 dark:fill-cream/55"
              >
                {toPersianDigits(Number(labelVal.toFixed(1)).toString().replace('.', '٫'))}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {points.length >= 2 && (
          <path
            d={linePath}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((pt, idx) => {
          const isSelected = activeDatum?.key === pt.key;
          return (
            <g
              key={pt.key}
              className="cursor-pointer"
              onClick={() => setSelectedIndex(idx)}
              role="button"
              tabIndex={0}
              aria-label={`${pt.label}: ${toPersianDigits(pt.value)} ${unit}`}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedIndex(idx);
                }
              }}
            >
              <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 6.5 : 4.5}
                fill={isSelected ? '#FF7A1A' : strokeColor}
                stroke="#FAF8F5"
                strokeWidth="2.5"
              />
              {(points.length <= 7 || idx === 0 || idx === points.length - 1 || isSelected) && (
                <text
                  x={pt.x}
                  y={height - 4}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-plum-800/65 dark:fill-cream/65"
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      </div>
    </div>
  );
}
