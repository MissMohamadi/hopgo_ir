import { Navigation, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { LazyOsmMap } from '@/src/components/map/LazyOsmMap';
import type { GeoPoint, WalkReport, WalkRequest } from '@/src/types';
import { toPersianDigits } from '@/src/utils/format';
import { formatDistancePersian, totalRouteDistanceMeters } from '@/src/utils/geo';

interface ActiveWalkTrackerSheetProps {
  walk: WalkRequest | null;
  onClose: () => void;
  onComplete: (walkId: string, report: WalkReport) => Promise<string | null>;
}

export function ActiveWalkTrackerSheet({
  walk,
  onClose,
  onComplete,
}: ActiveWalkTrackerSheetProps) {
  const watchIdRef = useRef<number | null>(null);
  const [tracking, setTracking] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [routePoints, setRoutePoints] = useState<GeoPoint[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [summary, setSummary] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopTracking = () => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTracking(false);
  };

  useEffect(() => {
    if (!walk) {
      stopTracking();
      setRoutePoints([]);
      setElapsedSeconds(0);
      setGeoStatus(null);
      setSummary('');
      setError(null);
      return;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      window.clearInterval(timer);
      stopTracking();
    };
  }, [walk]);

  const startTracking = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('مرورگر شما از ثبت موقعیت مکانی پشتیبانی نمی‌کند. می‌توانید بدون نقشه گزارش را ثبت کنید.');
      return;
    }

    setGeoStatus('در حال درخواست مجوز موقعیت مکانی مرورگر...');
    setTracking(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const point: GeoPoint = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
          recordedAt: new Date().toISOString(),
        };
        setGeoStatus('ثبت مسیر فعال است. لطفاً این صفحه را باز نگه دارید.');
        setRoutePoints((prev) => {
          const last = prev[prev.length - 1];
          if (last && last.lat === point.lat && last.lng === point.lng) {
            return prev;
          }
          return [...prev, point];
        });
      },
      (geoErr) => {
        setTracking(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setGeoStatus('اجازه‌ی دسترسی به موقعیت مکانی داده نشد. بدون ثبت مسیر هم می‌توانید گردش را به پایان برسانید.');
        } else {
          setGeoStatus('دریافت موقعیت مکانی در این لحظه ممکن نبود. می‌توانید دوباره تلاش کنید یا گزارش را دستی ثبت نمایید.');
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
  };

  const distanceMeters = totalRouteDistanceMeters(routePoints);
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const formattedClock = `${toPersianDigits(String(mins).padStart(2, '0'))}:${toPersianDigits(String(secs).padStart(2, '0'))}`;

  const handleFinish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!walk) return;
    setError(null);

    if (!summary.trim()) {
      setError('لطفاً گزارش کوتاهی از وضعیت سگ در پایان گردش بنویسید.');
      return;
    }

    stopTracking();
    setSaving(true);
    const report: WalkReport = {
      summary: summary.trim(),
      distanceMeters,
      durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60) || walk.durationMinutes),
      routePoints,
      completedAt: new Date().toISOString(),
    };
    const err = await onComplete(walk.id, report);
    setSaving(false);

    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <BottomSheet
      open={Boolean(walk)}
      onClose={() => {
        stopTracking();
        onClose();
      }}
      title={walk ? `گردش فعال: ${walk.petName}` : 'گردش فعال'}
      description="برای ثبت پیوسته‌ی مسیر با Geolocation مرورگر، لازم است این صفحه در طول گردش باز بماند."
    >
      {walk && (
        <div className="space-y-4">
          {/* Metrics row */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-cream-soft p-3 dark:bg-plum-950">
              <p className="text-[11px] font-medium text-plum-800/65 dark:text-cream/65">زمان</p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {formattedClock}
              </p>
            </div>
            <div className="rounded-2xl bg-cream-soft p-3 dark:bg-plum-950">
              <p className="text-[11px] font-medium text-plum-800/65 dark:text-cream/65">مسافت ثبت‌شده</p>
              <p className="mt-0.5 text-base font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {formatDistancePersian(distanceMeters)}
              </p>
            </div>
            <div className="rounded-2xl bg-cream-soft p-3 dark:bg-plum-950">
              <p className="text-[11px] font-medium text-plum-800/65 dark:text-cream/65">نقاط GPS</p>
              <p className="mt-0.5 text-lg font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {toPersianDigits(routePoints.length)}
              </p>
            </div>
          </div>

          {/* Geolocation controls */}
          <div className="rounded-2xl border border-mint/35 bg-mint-50/70 p-3.5 space-y-2.5 dark:border-mint/25 dark:bg-mint/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-plum-900 dark:text-cream">
                <Navigation className="h-4 w-4 text-mint-700 dark:text-mint" aria-hidden="true" />
                <span>ثبت مسیر با مجوز مرورگر</span>
              </span>
              {tracking ? (
                <Button variant="secondary" onClick={stopTracking}>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>توقف ثبت</span>
                </Button>
              ) : (
                <Button variant="mint" onClick={startTracking}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>شروع ثبت مسیر</span>
                </Button>
              )}
            </div>
            {geoStatus && (
              <p className="text-xs leading-6 text-plum-900/80 dark:text-cream/80">{geoStatus}</p>
            )}
          </div>

          <LazyOsmMap
            center={routePoints[routePoints.length - 1] ?? walk.location}
            routePoints={routePoints}
            heightClassName="h-48"
          />

          <form onSubmit={(event) => void handleFinish(event)} className="space-y-3">
            <div className="space-y-1.5">
              <label htmlFor="walk-report-summary" className="block text-sm font-bold text-plum-900 dark:text-cream">
                گزارش پایان گردش
              </label>
              <textarea
                id="walk-report-summary"
                rows={3}
                placeholder="مثلاً سگ سرحال بود، آب نوشید و بدون مشکل به خانه برگشت..."
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                className="w-full rounded-2xl border border-plum-800/15 bg-white p-3.5 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" disabled={saving} className="w-full">
              {saving ? 'در حال ثبت گزارش...' : 'پایان گردش و ارسال گزارش'}
            </Button>
          </form>
        </div>
      )}
    </BottomSheet>
  );
}
