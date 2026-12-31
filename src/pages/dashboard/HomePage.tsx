import { ArrowLeft, Bell, CalendarDays, Check, Dog, HeartPulse, PawPrint, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { PageLoader } from '@/src/components/PageLoader';
import { MEDIA } from '@/src/content/media';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { healthService, petService, walkService } from '@/src/services';
import type { CareReminder, Pet, WalkRequest } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatJalaliDate, formatToman, toPersianDigits } from '@/src/utils/format';
import { formatJalaliCompact } from '@/src/utils/jalali';
import { formatPetAge } from '@/src/utils/petFormat';

const ACTIVE_WALK_STATUS_LABELS: Record<WalkRequest['status'], string> = {
  pending: 'در انتظار همیار',
  offered: 'دارای پیشنهاد',
  confirmed: 'تایید شده',
  in_progress: 'در حال گردش',
  completed: 'تمام شده',
  cancelled: 'لغو شده',
};

export default function HomePage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [walks, setWalks] = useState<WalkRequest[]>([]);
  const [reminders, setReminders] = useState<CareReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const [petsRes, walksRes, remindersRes] = await Promise.all([
      petService.listByOwner(user.id),
      walkService.listForOwner(user.id),
      healthService.listReminders(),
    ]);

    if (!petsRes.ok) {
      setError(petsRes.message);
      setLoading(false);
      return;
    }
    if (!walksRes.ok) {
      setError(walksRes.message);
      setLoading(false);
      return;
    }
    if (!remindersRes.ok) {
      setError(remindersRes.message);
      setLoading(false);
      return;
    }

    const userPetIds = new Set(petsRes.data.map((p) => p.id));
    setPets(petsRes.data);
    setWalks(walksRes.data);
    setReminders(remindersRes.data.filter((item) => userPetIds.has(item.petId)));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const handleToggleReminder = async (reminder: CareReminder) => {
    const res = await healthService.toggleReminder(reminder.id, !reminder.isCompleted);
    if (res.ok) {
      setReminders((prev) => prev.map((item) => (item.id === reminder.id ? res.data : item)));
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  const activeWalks = walks.filter((w) =>
    ['pending', 'offered', 'confirmed', 'in_progress'].includes(w.status)
  );
  const openReminders = reminders.filter((r) => !r.isCompleted);
  const hasDog = pets.some((p) => p.species === 'dog');
  const todayLabel = formatJalaliDate(new Date(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Airy Welcome Hero matching LandingPage / Owner / Walker */}
      <section className="hopgo-mesh-light overflow-hidden rounded-[32px] border border-plum-800/8 p-5 sm:p-8 shadow-[var(--shadow-soft)] dark:border-cream/10">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-8">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-coral-700 dark:text-coral">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{todayLabel}</span>
            </p>
            <h1 className="text-[clamp(1.65rem,3vw,2.35rem)] font-extrabold leading-[1.28] text-plum-900 dark:text-cream">
              {user?.displayName ? `سلام ${user.displayName}` : 'خلاصه‌ی امروز هاپگو'}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-plum-800/72 dark:text-cream/72">
              حالت فعلی:{' '}
              <strong className="text-plum-900 dark:text-cream">
                {user?.activeMode === 'helper' ? 'همیار هاپ‌گردی' : 'صاحب پت'}
              </strong>
              {' · '}
              همه‌ی درخواست‌های پیاده‌روی، حیوانات و یادآورهای سلامت در یک نگاه.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button variant="primary" onClick={() => navigate('/app/pets?new=1')}>
                <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                <span>افزودن حیوان</span>
              </Button>
              <Button variant="secondary" onClick={() => navigate('/app/walks')}>
                <Dog className="h-4.5 w-4.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                <span>هاپ‌گردی جدید</span>
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  if (!user) return;
                  void updateProfile({
                    activeMode: user.activeMode === 'owner' ? 'helper' : 'owner',
                  });
                }}
                className="lg:hidden"
              >
                جابه‌جایی به {user?.activeMode === 'helper' ? 'صاحب پت' : 'همیار'}
              </Button>
            </div>
          </div>

          <div className="hidden md:block md:col-span-4">
            <div className="overflow-hidden rounded-[24px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:ring-cream/12">
              <img
                src={user?.activeMode === 'helper' ? MEDIA.heroWalker : MEDIA.heroLanding}
                alt={user?.activeMode === 'helper' ? 'همیار در حال پیاده‌روی با سگ‌ها' : 'صاحب پت در حال پیاده‌روی با سگ'}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
        >
          {error}
        </div>
      )}

      {/* Today's Summary Cards — matching Landing stats strip */}
      <section aria-label="آمار امروز" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          to="/app/pets"
          className="hopgo-card-surface group flex items-center justify-between gap-4 rounded-[28px] border border-plum-800/8 p-5 sm:p-6 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)] dark:border-cream/10"
        >
          <div>
            <span className="text-sm font-bold text-plum-800/68 dark:text-cream/68">
              حیوانات ثبت‌شده
            </span>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
              {toPersianDigits(pets.length)}
            </p>
          </div>
          <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-mint-50 text-mint-700 transition-colors group-hover:bg-mint-100 dark:bg-mint/20 dark:text-mint-200">
            <PawPrint className="h-6 w-6" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/app/walks"
          className="hopgo-card-surface group flex items-center justify-between gap-4 rounded-[28px] border border-plum-800/8 p-5 sm:p-6 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)] dark:border-cream/10"
        >
          <div>
            <span className="text-sm font-bold text-plum-800/68 dark:text-cream/68">
              هاپ‌گردی فعال
            </span>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
              {toPersianDigits(activeWalks.length)}
            </p>
          </div>
          <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-coral-50 text-coral-600 transition-colors group-hover:bg-coral-100 dark:bg-coral/20 dark:text-coral">
            <Dog className="h-6 w-6" aria-hidden="true" />
          </span>
        </Link>

        <Link
          to="/app/health"
          className="hopgo-card-surface group flex items-center justify-between gap-4 rounded-[28px] border border-plum-800/8 p-5 sm:p-6 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)] dark:border-cream/10"
        >
          <div>
            <span className="text-sm font-bold text-plum-800/68 dark:text-cream/68">
              یادآورهای باز
            </span>
            <p className="mt-2 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
              {toPersianDigits(openReminders.length)}
            </p>
          </div>
          <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-mint-50 text-mint-700 transition-colors group-hover:bg-mint-100 dark:bg-mint/20 dark:text-mint-200">
            <Bell className="h-6 w-6" aria-hidden="true" />
          </span>
        </Link>
      </section>

      {/* Main 2-column Bento layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Active Walks */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">
              درخواست‌های فعال هاپ‌گردی
            </h2>
            <Link
              to="/app/walks"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 text-xs font-bold text-coral-700 transition-colors hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15"
            >
              <span>مشاهده‌ی همه</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {activeWalks.length === 0 ? (
            <EmptyState
              imageSrc={MEDIA.heroOwner}
              imageAlt="صاحب سگ در حال پیاده‌روی در مسیر درخت‌کاری‌شده"
              title="هنوز درخواست فعالی ثبت نشده است"
              description={
                hasDog
                  ? 'زمان، محله و مبلغ پیشنهادی خود را ثبت کنید تا همیارهای محلی برای پیاده‌روی پیشنهاد ارسال کنند.'
                  : 'ابتدا سگ خود را در بخش حیوانات من اضافه کنید تا برای ثبت هاپ‌گردی آماده باشید.'
              }
              action={
                <Button
                  variant={hasDog ? 'plum' : 'primary'}
                  onClick={() => navigate(hasDog ? '/app/walks' : '/app/pets?new=1')}
                >
                  {hasDog ? 'ثبت درخواست هاپ‌گردی' : 'ثبت اولین حیوان'}
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {activeWalks.slice(0, 3).map((walk) => (
                <article
                  key={walk.id}
                  className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 transition-all hover:shadow-[var(--shadow-elevated)] dark:border-cream/10"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                        <Dog className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-extrabold text-plum-900 dark:text-cream">
                          {walk.petName}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-plum-800/66 dark:text-cream/66">
                          {walk.neighborhood} · {walk.dateJalali} · {toPersianDigits(walk.durationMinutes)} دقیقه
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-coral-700 dark:text-coral shrink-0">
                      {ACTIVE_WALK_STATUS_LABELS[walk.status]}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-plum-800/6 pt-3 dark:border-cream/8">
                    <span className="text-sm font-extrabold tabular-nums text-plum-900 dark:text-cream">
                      {formatToman(walk.suggestedPriceToman)}
                    </span>
                    <Link
                      to="/app/walks"
                      className="inline-flex items-center gap-1 text-xs font-bold text-mint-700 hover:text-plum-900 dark:text-mint-200 dark:hover:text-cream"
                    >
                      <span>جزئیات</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Reminders */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">یادآورها</h2>
            <Link
              to="/app/health"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 text-xs font-bold text-mint-700 transition-colors hover:bg-mint-50 dark:text-mint-200 dark:hover:bg-mint/15"
            >
              <span>سلامت و مراقبت</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {openReminders.length === 0 ? (
            <EmptyState
              illustration={
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                  <HeartPulse className="h-8 w-8" aria-hidden="true" />
                </span>
              }
              title="یادآوری در انتظار ندارید"
              description="نوبت دامپزشک، دارو و واکسن‌ها در بخش سلامت و مراقبت مدیریت می‌شوند."
              action={
                <Button variant="secondary" onClick={() => navigate('/app/health')}>
                  مشاهده‌ی بخش سلامت
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {openReminders.slice(0, 4).map((reminder) => (
                <div
                  key={reminder.id}
                  className="hopgo-card-surface flex items-center gap-3.5 rounded-[24px] border border-plum-800/8 p-4 dark:border-cream/10"
                >
                  <button
                    type="button"
                    onClick={() => void handleToggleReminder(reminder)}
                    aria-label={`تکمیل یادآور ${reminder.title}`}
                    className={cn(
                      'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors cursor-pointer',
                      reminder.isCompleted
                        ? 'border-mint-600 bg-mint-600 text-white dark:border-mint dark:bg-mint dark:text-plum-950'
                        : 'border-plum-800/18 hover:border-mint-600 hover:bg-mint-50 dark:border-cream/25 dark:hover:bg-mint/15'
                    )}
                  >
                    {reminder.isCompleted && <Check className="h-5 w-5" aria-hidden="true" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-plum-900 dark:text-cream">
                      {reminder.title}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-plum-800/65 dark:text-cream/65">
                      {formatJalaliCompact(reminder.dueDateIso)}
                      {reminder.dueTime ? ` · ساعت ${toPersianDigits(reminder.dueTime)}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Pets preview row */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">حیوانات من</h2>
          <Link
            to="/app/pets"
            className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 text-xs font-bold text-plum-800 transition-colors hover:bg-[#f4f6f2] dark:text-cream dark:hover:bg-plum-900"
          >
            <span>مدیریت همه</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {pets.length === 0 ? (
          <EmptyState
            layout="split"
            imageSrc={MEDIA.caretakerPuppy}
            imageAlt="مراقب در حال نوازش توله‌سگ"
            title="هنوز حیوان خانگی ثبت نکرده‌اید"
            description="پروفایل سگ یا گربه‌ی خود را با نام، نژاد، سن، وزن، نکات رفتاری و تاریخچه‌ی واکسیناسیون بسازید تا همه‌چیز در یک جا همراهتان باشد."
            highlights={[
              'پرونده‌ی اختصاصی با عکس، نژاد و نکات رفتاری',
              'پیگیری واکسن‌ها، وزن، خواب و یادآورهای دامپزشک',
              'آماده‌ی ثبت درخواست هاپ‌گردی با یک کلیک',
            ]}
            action={
              <Button variant="primary" size="lg" onClick={() => navigate('/app/pets?new=1')}>
                <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                <span>افزودن اولین حیوان</span>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pets.slice(0, 3).map((pet) => (
              <Link
                key={pet.id}
                to="/app/pets"
                className="hopgo-card-surface flex items-center gap-4 rounded-[28px] border border-plum-800/8 p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)] dark:border-cream/10"
              >
                {pet.photoDataUrl ? (
                  <img
                    src={pet.photoDataUrl}
                    alt={pet.name}
                    className="h-18 w-18 shrink-0 rounded-[20px] object-cover ring-1 ring-plum-800/10 dark:ring-cream/15"
                  />
                ) : (
                  <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-[20px] bg-mint-50 text-mint-700 dark:bg-plum-800 dark:text-mint-200">
                    <PawPrint className="h-8 w-8" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate text-base font-extrabold text-plum-900 dark:text-cream">
                    {pet.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs font-medium text-plum-800/68 dark:text-cream/68">
                    {pet.species === 'dog' ? 'سگ' : 'گربه'}
                    {pet.breed ? ` · ${pet.breed}` : ''}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold tabular-nums text-plum-800/58 dark:text-cream/58">
                    {formatPetAge(pet.ageMonths)} · {toPersianDigits(pet.vaccinations.length)} واکسن
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Warm CTA banner when user has dog(s) but no active walks */}
      {hasDog && activeWalks.length === 0 && (
        <section className="hopgo-orange-banner overflow-hidden rounded-[32px] p-6 sm:p-8 text-white shadow-[var(--shadow-elevated)]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-lg space-y-1.5">
              <h2 className="text-xl font-extrabold sm:text-2xl">
                آماده‌ی یک پیاده‌روی شاد هستید؟
              </h2>
              <p className="text-sm leading-7 text-white/92">
                همیارهای تأییدشده‌ی محله‌ی شما آماده‌اند تا با گزارش مسیر، مراقب دوست پشمالوی شما باشند.
              </p>
            </div>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/app/walks')}
              className="border-white/80 bg-white text-plum-900 hover:bg-cream dark:bg-white dark:text-plum-900 dark:hover:bg-cream w-full sm:w-auto"
            >
              <span>رزرو هاپ‌گردی</span>
              <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
