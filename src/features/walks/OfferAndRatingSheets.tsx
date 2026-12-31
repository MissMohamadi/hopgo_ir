import { Star } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import type { WalkOffer, WalkRequest } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatToman, toEnglishDigits, toPersianDigits } from '@/src/utils/format';

interface SubmitOfferSheetProps {
  walk: WalkRequest | null;
  onClose: () => void;
  onSubmit: (walkId: string, priceToman: number, message: string) => Promise<string | null>;
}

export function SubmitOfferSheet({ walk, onClose, onSubmit }: SubmitOfferSheetProps) {
  const [priceText, setPriceText] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walk) return;
    setError(null);
    setPriceText(String(walk.suggestedPriceToman));
    setMessage('');
  }, [walk]);

  const parsedPrice = Number(toEnglishDigits(priceText).replace(/[^\d]/g, '')) || 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!walk) return;
    setError(null);
    if (parsedPrice < 10000) {
      setError('لطفاً مبلغ معتبری به تومان وارد کنید.');
      return;
    }
    setSaving(true);
    const err = await onSubmit(walk.id, parsedPrice, message.trim());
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
      onClose={onClose}
      title="ارسال پیشنهاد هاپ‌گردی"
      description={walk ? `${walk.petName} · محدوده‌ی ${walk.neighborhood}` : undefined}
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="offer-price" className="block text-sm font-bold text-plum-900 dark:text-cream">
            مبلغ پیشنهادی شما (تومان)
          </label>
          <input
            id="offer-price"
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={priceText}
            onChange={(event) => setPriceText(event.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-start text-base font-bold tabular-nums text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
          />
          <p className="text-xs text-plum-800/65 dark:text-cream/65">
            معادل: {formatToman(parsedPrice)}
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="offer-message" className="block text-sm font-bold text-plum-900 dark:text-cream">
            پیام برای صاحب پت (اختیاری)
          </label>
          <textarea
            id="offer-message"
            rows={3}
            placeholder="مثلاً آماده‌ی حضور در ساعت مشخص‌شده هستم..."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="w-full rounded-2xl border border-plum-800/15 bg-white p-3.5 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={saving} className="w-full sm:w-auto">
            {saving ? 'در حال ارسال...' : 'ارسال پیشنهاد'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}

interface ReviewOffersSheetProps {
  walk: WalkRequest | null;
  onClose: () => void;
  onSelectOffer: (walkId: string, offer: WalkOffer) => Promise<void>;
}

export function ReviewOffersSheet({ walk, onClose, onSelectOffer }: ReviewOffersSheetProps) {
  const [busyId, setBusyId] = useState<string | null>(null);

  return (
    <BottomSheet
      open={Boolean(walk)}
      onClose={onClose}
      title="پیشنهادهای همیارها"
      description="پس از انتخاب یک همیار، آدرس دقیق و شماره‌ی تماس برای هماهنگی نهایی نمایش داده می‌شوند."
    >
      {walk && walk.offers.length === 0 ? (
        <p className="text-sm text-plum-800/70 dark:text-cream/70">
          هنوز پیشنهادی برای این درخواست ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {walk?.offers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl border border-plum-800/12 bg-cream-soft/75 p-4 space-y-2 dark:border-cream/12 dark:bg-plum-950/70"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">
                  {offer.helperName || 'همیار هاپگو'}
                </h3>
                <span className="text-sm font-extrabold tabular-nums text-coral-700 dark:text-coral">
                  {formatToman(offer.proposedPriceToman)}
                </span>
              </div>
              {offer.message && (
                <p className="text-sm leading-7 text-plum-800/78 dark:text-cream/78">{offer.message}</p>
              )}
              <div className="pt-1">
                <Button
                  variant="mint"
                  disabled={busyId === offer.id}
                  onClick={() => {
                    if (!walk) return;
                    setBusyId(offer.id);
                    void onSelectOffer(walk.id, offer).finally(() => {
                      setBusyId(null);
                      onClose();
                    });
                  }}
                  className="w-full"
                >
                  {busyId === offer.id ? 'در حال تایید...' : 'تایید این همیار'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </BottomSheet>
  );
}

interface RateWalkSheetProps {
  walk: WalkRequest | null;
  onClose: () => void;
  onRate: (walkId: string, rating: 1 | 2 | 3 | 4 | 5, note: string) => Promise<string | null>;
}

export function RateWalkSheet({ walk, onClose, onRate }: RateWalkSheetProps) {
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walk) return;
    setError(null);
    setRating(walk.report?.rating ?? 5);
    setNote(walk.report?.reviewNote ?? '');
  }, [walk]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!walk) return;
    setSaving(true);
    const err = await onRate(walk.id, rating, note.trim());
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
      onClose={onClose}
      title="امتیازدهی به هاپ‌گردی"
      description={walk ? `${walk.petName} · ${walk.selectedHelperName || 'همیار'}` : undefined}
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5">
        <div className="space-y-2 text-center">
          <p className="text-sm font-bold text-plum-900 dark:text-cream">
            تجربه‌ی خود را از {toPersianDigits(1)} تا {toPersianDigits(5)} امتیاز دهید
          </p>
          <div className="flex items-center justify-center gap-2" role="radiogroup" aria-label="امتیاز ۱ تا ۵">
            {([1, 2, 3, 4, 5] as const).map((star) => (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`امتیاز ${toPersianDigits(star)}`}
                onClick={() => setRating(star)}
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-soft hover:bg-coral-50 dark:bg-plum-950 cursor-pointer"
              >
                <Star
                  className={cn(
                    'h-7 w-7 transition-colors',
                    star <= rating
                      ? 'fill-coral text-coral'
                      : 'text-plum-800/25 dark:text-cream/25'
                  )}
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="rate-note" className="block text-sm font-bold text-plum-900 dark:text-cream">
            یادداشت (اختیاری)
          </label>
          <textarea
            id="rate-note"
            rows={3}
            placeholder="بازخورد کوتاه درباره‌ی این گردش..."
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="w-full rounded-2xl border border-plum-800/15 bg-white p-3.5 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={saving} className="w-full sm:w-auto">
            {saving ? 'در حال ثبت...' : 'ثبت امتیاز'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
