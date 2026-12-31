import { motion } from 'motion/react';
import { ArrowLeft, Headphones, Mail, Phone, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RevealSection } from '@/src/components/RevealSection';
import { HOPGO_CONTACT_EMAIL, HOPGO_CONTACT_PHONE } from '@/src/content/contact';
import { HOME_FAQS, OWNER_FAQS, WALKER_FAQS } from '@/src/content/faqs';
import { MEDIA } from '@/src/content/media';
import { FaqAccordion } from '@/src/features/landing/FaqAccordion';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

type FaqCategory = 'all' | 'general' | 'owner' | 'walker';

const FAQ_TABS: { id: FaqCategory; label: string }[] = [
  { id: 'all', label: 'همه‌ی سوالات' },
  { id: 'general', label: 'صفحه‌ی اصلی' },
  { id: 'owner', label: 'صاحبان سگ' },
  { id: 'walker', label: 'داگ واکرها' },
];

const FAQ_SECTIONS = [
  {
    id: 'general' as const,
    title: 'سوالات عمومی هاپگو',
    description: 'نحوه‌ی کارکرد کلی پلتفرم، حریم خصوصی آدرس و امکانات نگهداری از پت.',
    items: HOME_FAQS,
  },
  {
    id: 'owner' as const,
    title: 'سوالات صاحبان سگ',
    description: 'نکات مربوط به رزرو، احراز هویت مراقبین، پرداخت امن و لغو درخواست.',
    items: OWNER_FAQS,
  },
  {
    id: 'walker' as const,
    title: 'سوالات داگ واکرها',
    description: 'شرایط پذیرش درخواست‌ها، ایمنی گردش، لغو رزرو و تسویه حساب.',
    items: WALKER_FAQS,
  },
];

export default function FaqPage() {
  const prefersReduced = useReducedMotionSafe();
  const [activeTab, setActiveTab] = useState<FaqCategory>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleSections = useMemo(() => {
    return FAQ_SECTIONS.filter((sec) => activeTab === 'all' || sec.id === activeTab)
      .map((sec) => ({
        ...sec,
        items: normalizedQuery
          ? sec.items.filter(
              (item) =>
                item.question.toLowerCase().includes(normalizedQuery) ||
                item.answer.toLowerCase().includes(normalizedQuery)
            )
          : sec.items,
      }))
      .filter((sec) => sec.items.length > 0);
  }, [activeTab, normalizedQuery]);

  const totalCount = HOME_FAQS.length + OWNER_FAQS.length + WALKER_FAQS.length;

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* Header Hero */}
        <section className="hopgo-mesh-light pt-10 pb-12 sm:pt-14 sm:pb-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-2xl"
            >
              <p className="text-sm font-bold text-coral-600 dark:text-coral">مرکز پاسخ‌گویی هاپگو</p>
              <h1 className="mt-2.5 text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.24] text-plum-900 dark:text-cream text-balance">
                سوالات متداول
              </h1>
              <p className="mt-3 text-sm leading-8 text-plum-800/74 sm:text-base dark:text-cream/74">
                پاسخ کامل {toPersianDigits(totalCount)} پرسش پرتکرار از بخش‌های صفحه‌ی اصلی، صاحبان
                سگ و داگ واکرها را یکجا ببینید.
              </p>

              {/* Search */}
              <div className="mx-auto mt-6 max-w-lg">
                <label htmlFor="faq-search" className="sr-only">
                  جستجو در سوالات متداول
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute start-4 h-4.5 w-4.5 text-plum-800/45 dark:text-cream/45"
                    aria-hidden="true"
                  />
                  <input
                    id="faq-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="سوال خود را جستجو کنید..."
                    className="min-h-[48px] w-full rounded-full border border-plum-800/12 bg-white ps-11 pe-5 text-sm text-plum-900 shadow-[var(--shadow-soft)] placeholder:text-plum-800/45 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-900 dark:text-cream dark:placeholder:text-cream/45"
                  />
                </div>
              </div>

              {/* Interactive filter tabs */}
              <div
                role="tablist"
                aria-label="دسته‌بندی سوالات متداول"
                className="mt-6 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-plum-800/8 bg-white p-1.5 shadow-[var(--shadow-soft)] dark:border-cream/12 dark:bg-plum-900"
              >
                {FAQ_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'min-h-[40px] rounded-full px-4 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                        active
                          ? 'bg-plum-900 text-white dark:bg-coral dark:text-plum-950'
                          : 'text-plum-800/72 hover:text-plum-900 dark:text-cream/72 dark:hover:text-cream'
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>

        {/* FAQ Groups */}
        <section className="py-12 sm:py-16 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-12">
            {visibleSections.length > 0 ? (
              visibleSections.map((section, idx) => (
                <RevealSection key={section.id} delay={0.04 * idx}>
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-plum-900 dark:text-cream">
                        {section.title}
                      </h2>
                      <p className="mt-1 text-sm text-plum-800/68 dark:text-cream/68">
                        {section.description}
                      </p>
                    </div>
                    <FaqAccordion items={section.items} columns={1} />
                  </div>
                </RevealSection>
              ))
            ) : (
              <div className="rounded-[28px] border border-plum-800/8 bg-[#f8f9f6] px-6 py-12 text-center dark:border-cream/10 dark:bg-plum-900/65">
                <p className="text-base font-extrabold text-plum-900 dark:text-cream">
                  نتیجه‌ای برای جستجوی شما پیدا نشد
                </p>
                <p className="mt-2 text-sm text-plum-800/70 dark:text-cream/70">
                  عبارت دیگری را امتحان کنید یا فیلتر دسته‌بندی را روی «همه‌ی سوالات» قرار دهید.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveTab('all');
                  }}
                  className="mt-5 inline-flex min-h-[42px] items-center rounded-full bg-plum-900 px-6 text-sm font-bold text-white hover:bg-plum-800 cursor-pointer dark:bg-coral dark:text-plum-950"
                >
                  نمایش همه‌ی سوالات
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Support Card */}
        <section className="pb-16 pt-2 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="grid overflow-hidden rounded-[28px] border border-plum-800/8 bg-[#f4f5f2] shadow-[var(--shadow-soft)] sm:grid-cols-12 dark:border-cream/12 dark:bg-plum-900/75">
              <div className="sm:col-span-4 bg-cream-soft">
                <img
                  src={MEDIA.corgiPortrait}
                  alt="سگ کورگی خوشحال در بخش پشتیبانی"
                  referrerPolicy="no-referrer"
                  className="h-52 w-full object-cover object-top sm:h-full"
                />
              </div>
              <div className="sm:col-span-8 p-6 sm:p-8 flex flex-col justify-center gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-plum-900 dark:text-cream flex items-center gap-2">
                    <Headphones className="h-5.5 w-5.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                    <span>هنوز پاسخ سوال خود را پیدا نکردید؟</span>
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                    می‌توانید راهنمای استفاده از هاپگو را ببینید یا مستقیماً با پشتیبانی تماس
                    بگیرید.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-plum-900 dark:text-cream">
                  <a
                    href={`tel:${HOPGO_CONTACT_PHONE}`}
                    dir="ltr"
                    className="inline-flex items-center gap-2 tabular-nums hover:text-coral-700 dark:hover:text-coral"
                  >
                    <Phone className="h-4 w-4 text-coral-600 dark:text-coral" aria-hidden="true" />
                    <span>{HOPGO_CONTACT_PHONE}</span>
                  </a>
                  <span aria-hidden="true" className="text-plum-800/25 dark:text-cream/25">
                    ·
                  </span>
                  <span dir="ltr" className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                    <span>{HOPGO_CONTACT_EMAIL}</span>
                  </span>
                </div>

                <div className="pt-1 flex flex-wrap gap-3">
                  <Link
                    to="/guide"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-mint-600 px-6 text-sm font-bold text-white transition-colors hover:bg-mint-700 whitespace-nowrap dark:bg-mint dark:text-plum-950"
                  >
                    <span>مشاهده راهنمای استفاده</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/about"
                    className="inline-flex min-h-[44px] items-center rounded-full border border-plum-800/14 bg-white px-5 text-sm font-bold text-plum-900 transition-colors hover:bg-plum-50 whitespace-nowrap dark:border-cream/18 dark:bg-plum-950 dark:text-cream"
                  >
                    درباره هاپگو
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
