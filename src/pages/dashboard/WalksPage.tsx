import {
  CheckCircle2,
  ClipboardCheck,
  Dog,
  MapPin,
  Phone,
  Plus,
  Route,
  Search,
  Star,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { LazyOsmMap } from '@/src/components/map/LazyOsmMap';
import { PageLoader } from '@/src/components/PageLoader';
import { MEDIA } from '@/src/content/media';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { ActiveWalkTrackerSheet } from '@/src/features/walks/ActiveWalkTrackerSheet';
import { HelperProfileSheet } from '@/src/features/walks/HelperProfileSheet';
import {
  RateWalkSheet,
  ReviewOffersSheet,
  SubmitOfferSheet,
} from '@/src/features/walks/OfferAndRatingSheets';
import {
  isActiveWalkStatus,
  WALK_STATUS_META,
} from '@/src/features/walks/WalkConstants';
import {
  WalkRequestSheet,
  type WalkRequestDraft,
} from '@/src/features/walks/WalkRequestSheet';
import { helperService, petService, walkService } from '@/src/services';
import type {
  HelperProfile,
  Pet,
  WalkOffer,
  WalkReport,
  WalkRequest,
} from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatToman, toPersianDigits } from '@/src/utils/format';
import { formatDistancePersian } from '@/src/utils/geo';

type OwnerFilter = 'all' | 'active' | 'completed' | 'cancelled';
type HelperSubTab = 'open' | 'mine';

export default function WalksPage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [dogs, setDogs] = useState<Pet[]>([]);
  const [ownerWalks, setOwnerWalks] = useState<WalkRequest[]>([]);
  const [openWalks, setOpenWalks] = useState<WalkRequest[]>([]);
  const [helperWalks, setHelperWalks] = useState<WalkRequest[]>([]);
  const [helperProfile, setHelperProfile] = useState<HelperProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [ownerFilter, setOwnerFilter] = useState<OwnerFilter>('all');
  const [helperSubTab, setHelperSubTab] = useState<HelperSubTab>('open');
  const [areaFilter, setAreaFilter] = useState('');
  const [maxDurationFilter, setMaxDurationFilter] = useState<number | undefined>(undefined);

  // Interactive sheets & map expanders
  const [requestSheetOpen, setRequestSheetOpen] = useState(false);
  const [helperSheetOpen, setHelperSheetOpen] = useState(false);
  const [offerTargetWalk, setOfferTargetWalk] = useState<WalkRequest | null>(null);
  const [reviewTargetWalk, setReviewTargetWalk] = useState<WalkRequest | null>(null);
  const [trackerTargetWalk, setTrackerTargetWalk] = useState<WalkRequest | null>(null);
  const [rateTargetWalk, setRateTargetWalk] = useState<WalkRequest | null>(null);
  const [cancelTargetWalk, setCancelTargetWalk] = useState<WalkRequest | null>(null);
  const [expandedMapId, setExpandedMapId] = useState<string | null>(null);

  const isHelperMode = user?.activeMode === 'helper';

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const [petsRes, ownerRes, openRes, helperWalksRes, helperProfRes] = await Promise.all([
      petService.listByOwner(user.id),
      walkService.listForOwner(user.id),
      walkService.listOpenRequests(),
      walkService.listForHelper(user.id),
      helperService.getProfile(user.id),
    ]);

    if (!petsRes.ok) {
      setError(petsRes.message);
      setLoading(false);
      return;
    }
    if (!ownerRes.ok || !openRes.ok || !helperWalksRes.ok || !helperProfRes.ok) {
      setError('بارگذاری اطلاعات هاپ‌گردی با خطا روبه‌رو شد.');
      setLoading(false);
      return;
    }

    setDogs(petsRes.data.filter((pet) => pet.species === 'dog'));
    setOwnerWalks(ownerRes.data);
    setOpenWalks(openRes.data);
    setHelperWalks(helperWalksRes.data);
    setHelperProfile(helperProfRes.data);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredOwnerWalks = useMemo(() => {
    if (ownerFilter === 'all') return ownerWalks;
    if (ownerFilter === 'active') return ownerWalks.filter((w) => isActiveWalkStatus(w.status));
    return ownerWalks.filter((w) => w.status === ownerFilter);
  }, [ownerWalks, ownerFilter]);

  const filteredOpenWalks = useMemo(() => {
    return openWalks
      .filter((w) =>
        areaFilter.trim() ? w.neighborhood.includes(areaFilter.trim()) : true
      )
      .filter((w) => (maxDurationFilter ? w.durationMinutes <= maxDurationFilter : true));
  }, [openWalks, areaFilter, maxDurationFilter]);

  const activeOwnerCount = ownerWalks.filter((w) => isActiveWalkStatus(w.status)).length;
  const completedOwnerCount = ownerWalks.filter((w) => w.status === 'completed').length;

  const handleModeSwitch = async (mode: 'owner' | 'helper') => {
    if (!user || user.activeMode === mode) return;
    await updateProfile({ activeMode: mode });
  };

  const handleCreateRequest = async (draft: WalkRequestDraft): Promise<string | null> => {
    if (!user) return 'ابتدا وارد حساب شوید.';
    const chosenDog = dogs.find((d) => d.id === draft.petId);
    if (!chosenDog) return 'سگ انتخاب‌شده پیدا نشد.';

    const res = await walkService.createRequest({
      ownerId: user.id,
      ownerName: user.displayName || 'صاحب پت',
      ownerPhone: user.phone,
      petId: chosenDog.id,
      petName: chosenDog.name,
      petBreed: chosenDog.breed,
      dateJalali: draft.dateJalali,
      dateIso: draft.dateIso,
      timeSlot: draft.timeSlot,
      durationMinutes: draft.durationMinutes,
      neighborhood: draft.neighborhood,
      location: draft.location,
      exactAddress: draft.exactAddress,
      notes: draft.notes,
      suggestedPriceToman: draft.suggestedPriceToman,
    });

    if (!res.ok) return res.message;
    await loadData();
    return null;
  };

  const handleSaveHelperProfile = async (
    profile: Omit<HelperProfile, 'updatedAt'>
  ): Promise<string | null> => {
    const res = await helperService.upsertProfile(profile);
    if (!res.ok) return res.message;
    setHelperProfile(res.data);
    return null;
  };

  const handleSubmitOffer = async (
    walkId: string,
    priceToman: number,
    message: string
  ): Promise<string | null> => {
    if (!user) return 'ابتدا وارد حساب شوید.';
    const res = await walkService.submitOffer(walkId, {
      helperId: user.id,
      helperName: user.displayName || 'همیار هاپگو',
      proposedPriceToman: priceToman,
      message,
    });
    if (!res.ok) return res.message;
    await loadData();
    setHelperSubTab('mine');
    return null;
  };

  const handleSelectOffer = async (walkId: string, offer: WalkOffer) => {
    const res = await walkService.selectHelper(walkId, offer.id);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    await loadData();
  };

  const handleStartWalk = async (walk: WalkRequest) => {
    if (walk.status === 'confirmed') {
      const res = await walkService.updateStatus(walk.id, 'in_progress');
      if (!res.ok) {
        setError(res.message);
        return;
      }
      await loadData();
      setTrackerTargetWalk(res.data);
      return;
    }
    setTrackerTargetWalk(walk);
  };

  const handleCompleteWalk = async (walkId: string, report: WalkReport): Promise<string | null> => {
    const res = await walkService.completeWalk(walkId, report);
    if (!res.ok) return res.message;
    if (user && helperProfile) {
      await helperService.upsertProfile({
        ...helperProfile,
        completedWalksCount: helperProfile.completedWalksCount + 1,
      });
    }
    await loadData();
    return null;
  };

  const handleRateWalk = async (
    walkId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    note: string
  ): Promise<string | null> => {
    const res = await walkService.rateWalk(walkId, rating, note);
    if (!res.ok) return res.message;
    await loadData();
    return null;
  };

  const handleConfirmCancel = async () => {
    if (!cancelTargetWalk) return;
    const res = await walkService.updateStatus(cancelTargetWalk.id, 'cancelled');
    setCancelTargetWalk(null);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    await loadData();
  };

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Mode-aware airy hero matching DogOwnerPage & DogWalkerPage */}
      <section className="hopgo-mesh-light overflow-hidden rounded-[32px] border border-plum-800/8 p-5 sm:p-8 shadow-[var(--shadow-soft)] dark:border-cream/10">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-8">
            <div className="space-y-2">
              <h1 className="text-[clamp(1.65rem,3vw,2.35rem)] font-extrabold leading-[1.26] text-plum-900 dark:text-cream">
                هاپ‌گردی
              </h1>
              <p className="max-w-xl text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                {isHelperMode
                  ? 'درخواست‌های نزدیک را بررسی کنید، پیشنهاد ارسال نمایید و مسیر پیاده‌روی را ثبت کنید.'
                  : 'ثبت درخواست، دریافت پیشنهاد از همیارها و مدیریت کامل پیاده‌روی‌های سگ شما.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="حالت هاپ‌گردی"
                className="grid w-full grid-cols-2 gap-1 rounded-full bg-white p-1 border border-plum-800/8 shadow-xs sm:w-60 dark:border-cream/12 dark:bg-plum-950"
              >
                <button
                  type="button"
                  onClick={() => void handleModeSwitch('owner')}
                  className={cn(
                    'min-h-[42px] rounded-full text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer',
                    !isHelperMode
                      ? 'bg-plum-900 text-white shadow-xs dark:bg-coral dark:text-plum-950'
                      : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65 dark:hover:text-cream'
                  )}
                >
                  صاحب پت
                </button>
                <button
                  type="button"
                  onClick={() => void handleModeSwitch('helper')}
                  className={cn(
                    'min-h-[42px] rounded-full text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer',
                    isHelperMode
                      ? 'bg-mint-600 text-white shadow-xs dark:bg-mint dark:text-plum-950'
                      : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65 dark:hover:text-cream'
                  )}
                >
                  همیار
                </button>
              </div>

              {!isHelperMode && (
                <Button
                  variant="primary"
                  onClick={() => {
                    if (dogs.length === 0) {
                      navigate('/app/pets?new=1');
                      return;
                    }
                    setRequestSheetOpen(true);
                  }}
                  className="w-full sm:w-auto"
                >
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>{dogs.length === 0 ? 'ابتدا سگ را ثبت کنید' : 'درخواست جدید'}</span>
                </Button>
              )}
            </div>
          </div>

          <div className="hidden md:block md:col-span-4">
            <div className="overflow-hidden rounded-[24px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:ring-cream/12">
              <img
                src={isHelperMode ? MEDIA.heroWalker : MEDIA.heroOwner}
                alt={isHelperMode ? 'داگ واکر همراه با چند سگ در پارک' : 'صاحب سگ در حال پیاده‌روی'}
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

      {/* OWNER VIEW */}
      {!isHelperMode ? (
        <div className="space-y-6">
          {/* Quick Owner Stats Strip */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-[24px] bg-[#f4f6f2] p-4 sm:p-5 dark:bg-plum-900/65">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-plum-800/65 dark:text-cream/65">کل درخواست‌ها</span>
                <span className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-white text-plum-900 dark:bg-plum-800 dark:text-cream">
                  <Dog className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {toPersianDigits(ownerWalks.length)}
              </p>
            </div>
            <div className="rounded-[24px] bg-[#f4f6f2] p-4 sm:p-5 dark:bg-plum-900/65">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-plum-800/65 dark:text-cream/65">فعال</span>
                <span className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                  <ClipboardCheck className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {toPersianDigits(activeOwnerCount)}
              </p>
            </div>
            <div className="rounded-[24px] bg-[#f4f6f2] p-4 sm:p-5 dark:bg-plum-900/65">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-plum-800/65 dark:text-cream/65">تمام‌شده</span>
                <span className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {toPersianDigits(completedOwnerCount)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 dark:border-cream/10 dark:bg-plum-900/80">
              {([
                { id: 'all', label: 'همه' },
                { id: 'active', label: 'فعال' },
                { id: 'completed', label: 'تمام شده' },
                { id: 'cancelled', label: 'لغو شده' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOwnerFilter(tab.id)}
                  className={cn(
                    'min-h-[40px] rounded-full px-4 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer',
                    ownerFilter === tab.id
                      ? 'bg-white text-plum-900 shadow-[var(--shadow-soft)] dark:bg-plum-800 dark:text-cream'
                      : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65 dark:hover:text-cream'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredOwnerWalks.length === 0 ? (
            <EmptyState
              imageSrc={MEDIA.heroOwner}
              imageAlt="صاحب سگ در حال پیاده‌روی"
              title="درخواست هاپ‌گردی ثبت نشده است"
              description={
                dogs.length === 0
                  ? 'برای ثبت درخواست هاپ‌گردی، ابتدا اطلاعات سگ خود را در بخش حیوانات من وارد کنید.'
                  : 'با ثبت زمان، محله و مبلغ پیشنهادی، درخواست خود را برای همیارها منتشر کنید.'
              }
              action={
                <Button
                  variant="primary"
                  onClick={() => {
                    if (dogs.length === 0) navigate('/app/pets?new=1');
                    else setRequestSheetOpen(true);
                  }}
                >
                  {dogs.length === 0 ? 'ثبت اولین سگ' : 'ثبت اولین درخواست'}
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredOwnerWalks.map((walk) => {
                const statusMeta = WALK_STATUS_META[walk.status];
                const isConfirmedOrLater =
                  walk.status === 'confirmed' ||
                  walk.status === 'in_progress' ||
                  walk.status === 'completed';
                const mapOpen = expandedMapId === walk.id;

                return (
                  <article
                    key={walk.id}
                    className="hopgo-card-surface flex flex-col justify-between rounded-[28px] border border-plum-800/8 p-5 sm:p-6 space-y-4 transition-all hover:shadow-[var(--shadow-elevated)] dark:border-cream/10"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                            <Dog className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h2 className="truncate text-lg font-extrabold text-plum-900 dark:text-cream">
                              {walk.petName}
                              {walk.petBreed ? ` · ${walk.petBreed}` : ''}
                            </h2>
                            <p className="mt-1 text-xs font-medium text-plum-800/66 dark:text-cream/66">
                              {walk.dateJalali} · ساعت {walk.timeSlot} · {toPersianDigits(walk.durationMinutes)} دقیقه
                            </p>
                          </div>
                        </div>
                        <span className={cn('text-xs font-extrabold shrink-0', statusMeta.textClass)}>
                          {statusMeta.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-plum-800/75 dark:text-cream/75">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                          <span>محله: {walk.neighborhood}</span>
                        </span>
                        <span className="font-extrabold tabular-nums text-plum-900 dark:text-cream">
                          {formatToman(walk.suggestedPriceToman)}
                        </span>
                      </div>

                      {walk.notes && (
                        <p className="rounded-2xl bg-[#f4f6f2] p-3.5 text-xs leading-6 text-plum-900/82 dark:bg-plum-950/70 dark:text-cream/82">
                          {walk.notes}
                        </p>
                      )}

                      {isConfirmedOrLater && walk.selectedHelperName && (
                        <div className="rounded-2xl bg-mint-50 p-3.5 text-xs space-y-1 dark:bg-mint/15">
                          <p className="font-extrabold text-plum-900 dark:text-cream">
                            همیار انتخاب‌شده: {walk.selectedHelperName}
                          </p>
                          {walk.selectedHelperPhone && (
                            <p dir="ltr" className="text-start inline-flex items-center gap-1.5 font-bold tabular-nums text-plum-800 dark:text-cream">
                              <Phone className="h-3.5 w-3.5 text-mint-700 dark:text-mint" aria-hidden="true" />
                              <span>{toPersianDigits(walk.selectedHelperPhone)}</span>
                            </p>
                          )}
                        </div>
                      )}

                      {walk.report && (
                        <div className="rounded-2xl bg-[#f4f6f2] p-3.5 text-xs space-y-1.5 dark:bg-plum-950/75">
                          <p className="font-extrabold text-plum-900 dark:text-cream">
                            گزارش پایان گردش
                          </p>
                          <p className="leading-6 text-plum-800/80 dark:text-cream/80">
                            {walk.report.summary}
                          </p>
                          <p className="font-medium tabular-nums text-plum-800/65 dark:text-cream/65">
                            مدت: {toPersianDigits(walk.report.durationMinutes)} دقیقه · مسافت:{' '}
                            {formatDistancePersian(walk.report.distanceMeters)}
                          </p>
                          {walk.report.rating && (
                            <p className="inline-flex items-center gap-1 font-bold text-coral-700 dark:text-coral">
                              <Star className="h-3.5 w-3.5 fill-coral text-coral" aria-hidden="true" />
                              <span>امتیاز شما: {toPersianDigits(walk.report.rating)} از ۵</span>
                            </p>
                          )}
                        </div>
                      )}

                      {mapOpen && (
                        <div className="overflow-hidden rounded-2xl">
                          <LazyOsmMap
                            center={walk.report?.routePoints[0] ?? walk.location}
                            routePoints={walk.report?.routePoints}
                            heightClassName="h-44"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-plum-800/6 dark:border-cream/8">
                      {(walk.status === 'pending' || walk.status === 'offered') && (
                        <Button
                          variant={walk.offers.length > 0 ? 'mint' : 'secondary'}
                          onClick={() => setReviewTargetWalk(walk)}
                        >
                          <UserCheck className="h-4 w-4" aria-hidden="true" />
                          <span>
                            پیشنهادها ({toPersianDigits(walk.offers.length)})
                          </span>
                        </Button>
                      )}

                      {walk.status === 'completed' && (
                        <Button variant="primary" onClick={() => setRateTargetWalk(walk)}>
                          <Star className="h-4 w-4" aria-hidden="true" />
                          <span>{walk.report?.rating ? 'ویرایش امتیاز' : 'امتیازدهی'}</span>
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        onClick={() => setExpandedMapId(mapOpen ? null : walk.id)}
                      >
                        <Route className="h-4 w-4" aria-hidden="true" />
                        <span>{mapOpen ? 'بستن نقشه' : walk.report?.routePoints.length ? 'مشاهده‌ی مسیر' : 'نقشه'}</span>
                      </Button>

                      {(walk.status === 'pending' || walk.status === 'offered' || walk.status === 'confirmed') && (
                        <Button variant="ghost" onClick={() => setCancelTargetWalk(walk)}>
                          <XCircle className="h-4 w-4 text-coral-700 dark:text-coral" aria-hidden="true" />
                          <span className="text-coral-700 dark:text-coral">لغو</span>
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* HELPER VIEW */
        <div className="space-y-6">
          {/* Helper Profile Card — keeping exact interview sentence */}
          <div className={cn(
            'flex flex-col gap-4 rounded-[28px] p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between',
            helperProfile
              ? 'hopgo-card-surface border border-plum-800/8 dark:border-cream/10'
              : 'hopgo-mesh-plum text-cream shadow-[var(--shadow-elevated)]'
          )}>
            <div className="space-y-1.5">
              <h2 className={cn(
                'text-base sm:text-lg font-extrabold',
                helperProfile ? 'text-plum-900 dark:text-cream' : 'text-white'
              )}>
                {helperProfile ? 'پروفایل همیار شما فعال است' : 'پروفایل همیار خود را تکمیل کنید'}
              </h2>
              <p className={cn(
                'max-w-2xl text-xs sm:text-sm leading-7',
                helperProfile ? 'text-plum-800/72 dark:text-cream/72' : 'text-cream/86'
              )}>
                {helperProfile
                  ? `محله‌ها: ${helperProfile.serviceAreas.join('، ')} · ${toPersianDigits(helperProfile.completedWalksCount)} گردش تکمیل‌شده`
                  : 'پیش از ارسال پیشنهاد به صاحبان پت، معرفی کوتاه و محله‌های تحت پوشش خود را ثبت کنید تا کارشناسان ما برای مصاحبه با شما تماس بگیرند.'}
              </p>
            </div>
            <Button
              variant={helperProfile ? 'plum' : 'primary'}
              onClick={() => setHelperSheetOpen(true)}
              className="w-full sm:w-auto"
            >
              {helperProfile ? 'ویرایش پروفایل همیار' : 'تکمیل پروفایل'}
            </Button>
          </div>

          {/* Helper Stats Strip */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-[24px] bg-[#f4f6f2] p-4 sm:p-5 dark:bg-plum-900/65">
              <span className="text-xs font-bold text-plum-800/65 dark:text-cream/65">درخواست‌های باز</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {toPersianDigits(openWalks.length)}
              </p>
            </div>
            <div className="rounded-[24px] bg-[#f4f6f2] p-4 sm:p-5 dark:bg-plum-900/65">
              <span className="text-xs font-bold text-plum-800/65 dark:text-cream/65">پیشنهادهای من</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {toPersianDigits(helperWalks.length)}
              </p>
            </div>
            <div className="rounded-[24px] bg-[#f4f6f2] p-4 sm:p-5 dark:bg-plum-900/65">
              <span className="text-xs font-bold text-plum-800/65 dark:text-cream/65">گردش موفق</span>
              <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                {toPersianDigits(helperProfile?.completedWalksCount ?? 0)}
              </p>
            </div>
          </div>

          {/* Sub tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid w-full grid-cols-2 gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 sm:w-80 dark:border-cream/10 dark:bg-plum-900/80">
              <button
                type="button"
                onClick={() => setHelperSubTab('open')}
                className={cn(
                  'min-h-[42px] rounded-full text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer',
                  helperSubTab === 'open'
                    ? 'bg-white text-plum-900 shadow-[var(--shadow-soft)] dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
                )}
              >
                درخواست‌های باز ({toPersianDigits(openWalks.length)})
              </button>
              <button
                type="button"
                onClick={() => setHelperSubTab('mine')}
                className={cn(
                  'min-h-[42px] rounded-full text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer',
                  helperSubTab === 'mine'
                    ? 'bg-white text-plum-900 shadow-[var(--shadow-soft)] dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
                )}
              >
                هاپ‌گردی‌های من ({toPersianDigits(helperWalks.length)})
              </button>
            </div>
          </div>

          {helperSubTab === 'open' ? (
            <div className="space-y-5">
              {/* Filters bar matching DogOwnerPage overlapping search aesthetics */}
              <div className="grid gap-3 rounded-[28px] border border-plum-800/8 bg-white p-3 shadow-[var(--shadow-soft)] sm:grid-cols-12 sm:items-center dark:border-cream/10 dark:bg-plum-900/75">
                <div className="flex items-center gap-2.5 px-3 sm:col-span-6">
                  <Search className="h-4.5 w-4.5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                  <input
                    type="text"
                    aria-label="فیلتر بر اساس محله"
                    placeholder="جست‌وجو در نام محله..."
                    value={areaFilter}
                    onChange={(event) => setAreaFilter(event.target.value)}
                    className="min-h-[44px] w-full bg-transparent text-sm font-medium text-plum-950 placeholder:text-plum-800/45 focus:outline-none dark:text-cream dark:placeholder:text-cream/45"
                  />
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-full bg-[#f4f6f2] p-1 sm:col-span-6 dark:bg-plum-950">
                  {([
                    { value: undefined, label: 'همه' },
                    { value: 30, label: '۳۰د' },
                    { value: 45, label: '۴۵د' },
                    { value: 60, label: '۶۰د' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setMaxDurationFilter(opt.value)}
                      className={cn(
                        'min-h-[40px] rounded-full text-xs font-extrabold transition-all cursor-pointer',
                        maxDurationFilter === opt.value
                          ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                          : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOpenWalks.length === 0 ? (
                <EmptyState
                  imageSrc={MEDIA.heroWalker}
                  imageAlt="داگ واکر در حال پیاده‌روی با سگ‌ها"
                  title="درخواست بازی با این فیلتر پیدا نشد"
                  description="به‌محض اینکه صاحب سگی در این محدوده درخواست ثبت کند، اینجا نمایش داده می‌شود."
                />
              ) : (
                <div className="grid gap-5 lg:grid-cols-2">
                  {filteredOpenWalks.map((walk) => {
                    const alreadyOffered = walk.offers.some((o) => o.helperId === user?.id);
                    const mapOpen = expandedMapId === `open_${walk.id}`;

                    return (
                      <article
                        key={walk.id}
                        className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-6 space-y-3.5 transition-all hover:shadow-[var(--shadow-elevated)] dark:border-cream/10"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                              <Dog className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h3 className="truncate text-lg font-extrabold text-plum-900 dark:text-cream">
                                {walk.petName}
                                {walk.petBreed ? ` · ${walk.petBreed}` : ''}
                              </h3>
                              <p className="mt-1 text-xs font-medium text-plum-800/66 dark:text-cream/66">
                                {walk.dateJalali} · ساعت {walk.timeSlot} · {toPersianDigits(walk.durationMinutes)} دقیقه
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-extrabold tabular-nums text-coral-700 dark:text-coral shrink-0">
                            {formatToman(walk.suggestedPriceToman)}
                          </span>
                        </div>

                        <p className="flex items-center gap-1.5 text-xs font-semibold text-plum-800/75 dark:text-cream/75">
                          <MapPin className="h-3.5 w-3.5 text-mint-700 dark:text-mint-200 shrink-0" aria-hidden="true" />
                          <span>محدوده‌ی محله: {walk.neighborhood} (آدرس دقیق پس از تایید)</span>
                        </p>

                        {walk.notes && (
                          <p className="rounded-2xl bg-[#f4f6f2] p-3.5 text-xs leading-6 text-plum-900/82 dark:bg-plum-950/70 dark:text-cream/82">
                            {walk.notes}
                          </p>
                        )}

                        {mapOpen && (
                          <div className="overflow-hidden rounded-2xl">
                            <LazyOsmMap
                              center={walk.location}
                              approximateRadiusMeters={350}
                              zoom={14}
                              heightClassName="h-44"
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-plum-800/6 dark:border-cream/8">
                          <Button
                            variant="primary"
                            onClick={() => {
                              if (!helperProfile) {
                                setHelperSheetOpen(true);
                                return;
                              }
                              setOfferTargetWalk(walk);
                            }}
                          >
                            {alreadyOffered ? 'ویرایش پیشنهاد' : 'ارسال پیشنهاد'}
                          </Button>
                          <Button
                            variant="ghost"
                            onClick={() => setExpandedMapId(mapOpen ? null : `open_${walk.id}`)}
                          >
                            {mapOpen ? 'بستن نقشه' : 'نمایش محدوده'}
                          </Button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : helperWalks.length === 0 ? (
            <EmptyState
              imageSrc={MEDIA.heroLanding}
              imageAlt="پیاده‌روی شاد با سگ در خیابان آفتابی"
              title="هنوز پیشنهادی ارسال نکرده‌اید"
              description="از تب درخواست‌های باز، یک هاپ‌گردی مناسب پیدا کنید و پیشنهاد خود را بفرستید."
              action={
                <Button variant="plum" onClick={() => setHelperSubTab('open')}>
                  مشاهده‌ی درخواست‌های باز
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {helperWalks.map((walk) => {
                const isAssignedToMe = walk.selectedHelperId === user?.id;
                const statusMeta = WALK_STATUS_META[walk.status];

                return (
                  <article
                    key={walk.id}
                    className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-6 space-y-3.5 dark:border-cream/10"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                          {walk.petName}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-plum-800/66 dark:text-cream/66">
                          {walk.dateJalali} · ساعت {walk.timeSlot} · {walk.neighborhood}
                        </p>
                      </div>
                      <span className={cn('text-xs font-extrabold shrink-0', statusMeta.textClass)}>
                        {statusMeta.label}
                      </span>
                    </div>

                    {isAssignedToMe ? (
                      <div className="rounded-2xl bg-mint-50 p-3.5 text-xs space-y-1.5 dark:bg-mint/15">
                        <p className="font-extrabold text-plum-900 dark:text-cream">
                          آدرس دقیق: {walk.exactAddress}
                        </p>
                        <p dir="ltr" className="text-start inline-flex items-center gap-1.5 font-bold tabular-nums text-plum-800 dark:text-cream">
                          <Phone className="h-3.5 w-3.5 text-mint-700 dark:text-mint" aria-hidden="true" />
                          <span>{toPersianDigits(walk.ownerPhone)}</span>
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs leading-6 text-plum-800/65 dark:text-cream/65">
                        در انتظار تایید صاحب پت. آدرس دقیق و شماره‌ی تماس پس از تایید نمایش داده می‌شوند.
                      </p>
                    )}

                    {isAssignedToMe && (walk.status === 'confirmed' || walk.status === 'in_progress') && (
                      <Button
                        variant="primary"
                        onClick={() => void handleStartWalk(walk)}
                        className="w-full"
                      >
                        {walk.status === 'in_progress'
                          ? 'ادامه‌ی گردش و ثبت گزارش'
                          : 'شروع گردش و ثبت مسیر'}
                      </Button>
                    )}

                    {walk.report && (
                      <p className="text-xs font-medium tabular-nums text-plum-800/72 dark:text-cream/72">
                        گزارش ثبت شد · مسافت: {formatDistancePersian(walk.report.distanceMeters)}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sheets */}
      <WalkRequestSheet
        open={requestSheetOpen}
        onClose={() => setRequestSheetOpen(false)}
        dogs={dogs}
        defaultNeighborhood={user?.neighborhood}
        onSubmit={handleCreateRequest}
      />

      {user && (
        <HelperProfileSheet
          open={helperSheetOpen}
          onClose={() => setHelperSheetOpen(false)}
          userId={user.id}
          existing={helperProfile}
          onSave={handleSaveHelperProfile}
        />
      )}

      <SubmitOfferSheet
        walk={offerTargetWalk}
        onClose={() => setOfferTargetWalk(null)}
        onSubmit={handleSubmitOffer}
      />

      <ReviewOffersSheet
        walk={reviewTargetWalk}
        onClose={() => setReviewTargetWalk(null)}
        onSelectOffer={handleSelectOffer}
      />

      <ActiveWalkTrackerSheet
        walk={trackerTargetWalk}
        onClose={() => setTrackerTargetWalk(null)}
        onComplete={handleCompleteWalk}
      />

      <RateWalkSheet
        walk={rateTargetWalk}
        onClose={() => setRateTargetWalk(null)}
        onRate={handleRateWalk}
      />

      <BottomSheet
        open={Boolean(cancelTargetWalk)}
        onClose={() => setCancelTargetWalk(null)}
        title="لغو درخواست هاپ‌گردی"
        description={
          cancelTargetWalk
            ? `آیا از لغو درخواست هاپ‌گردی «${cancelTargetWalk.petName}» مطمئن هستید؟`
            : undefined
        }
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setCancelTargetWalk(null)} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button variant="primary" onClick={() => void handleConfirmCancel()} className="w-full sm:w-auto">
            بله، لغو شود
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
