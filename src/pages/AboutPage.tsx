import { motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Copy,
  Heart,
  Instagram,
  Mail,
  PawPrint,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { RevealSection } from '@/src/components/RevealSection';
import {
  HOPGO_CONTACT_EMAIL,
  HOPGO_CONTACT_PHONE,
  HOPGO_INSTAGRAM_URL,
} from '@/src/content/contact';
import { MEDIA } from '@/src/content/media';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';

const ABOUT_VALUES = [
  {
    icon: ShieldCheck,
    title: 'امنیت و اعتماد',
    description:
      'اطلاعات تماس و نشانی دقیق تنها پس از تأیید دوطرفه نمایش داده می‌شود تا آرامش خاطر هر دو طرف حفظ گردد.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    icon: Heart,
    title: 'مراقبت مسئولانه',
    description:
      'ما به رفاه حیوانات خانگی باور داریم و ابزارهایی می‌سازیم که پیاده‌روی، تغذیه و سلامت روزانه آن‌ها ساده‌تر مدیریت شود.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    icon: Users,
    title: 'همراهی واقعی با کاربران',
    description:
      'تیم پشتیبانی هاپگو برای پاسخ‌گویی به سوالات صاحبان پت و همیاران همیشه از طریق تماس و ایمیل در کنار شماست.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

export default function AboutPage() {
  const prefersReduced = useReducedMotionSafe();
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const handleCopy = async (value: string, field: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* Hero Split */}
        <section className="hopgo-mesh-light overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="text-sm font-bold text-coral-600 dark:text-coral">درباره هاپگو</p>
                  <h1 className="mt-2.5 text-[clamp(2rem,4.2vw,3.1rem)] font-extrabold leading-[1.24] tracking-tight text-plum-900 dark:text-cream text-balance">
                    همراه مطمئن برای سگ‌ها و خانواده‌هایشان
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-8 text-plum-800/76 dark:text-cream/76">
                    هاپگو یک پلتفرم ایرانی برای متصل کردن صاحبان سگ و گربه به داگ واکرها و مراقبین
                    محلی مطمئن است. ما با ترکیب سادگی، شفافیت و عشق به حیوانات، فرآیند برنامه‌ریزی
                    پیاده‌روی، پیگیری سلامت و هماهنگی مراقبت روزانه را برای شما آسان و امن می‌کنیم.
                  </p>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Link
                      to="/owner"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-coral-600 px-7 text-sm font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(255,122,26,0.65)] transition-colors hover:bg-coral-700 whitespace-nowrap"
                    >
                      <span>یافتن داگ واکر</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/walker"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-plum-800/14 bg-white px-6 text-sm font-bold text-plum-900 transition-colors hover:bg-plum-50 whitespace-nowrap dark:border-cream/18 dark:bg-plum-900 dark:text-cream dark:hover:bg-plum-800"
                    >
                      <PawPrint className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>داگ واکر شوید</span>
                    </Link>
                  </div>
                </motion.div>
              </div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6"
              >
                <div className="overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/6 dark:ring-cream/12">
                  <img
                    src={MEDIA.caretakerPuppy}
                    alt="مراقب هاپگو در حال در آغوش گرفتن سگ خانگی"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover object-top"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="max-w-xl">
              <h2 className="text-[clamp(1.65rem,3vw,2.2rem)] font-extrabold text-plum-900 dark:text-cream">
                ارزش‌های اصلی ما
              </h2>
              <p className="mt-2.5 text-sm leading-7 text-plum-800/72 sm:text-[15px] dark:text-cream/72">
                هر ویژگی در هاپگو با هدف ایجاد اعتماد متقابل میان صاحبان حیوانات خانگی و همیاران
                طراحی شده است.
              </p>
            </RevealSection>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {ABOUT_VALUES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealSection key={item.title} delay={0.05 * idx}>
                    <article className="h-full rounded-[28px] border border-plum-800/8 bg-[#f8f9f6] p-6 sm:p-7 dark:border-cream/10 dark:bg-plum-900/65">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBg}`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 text-lg font-extrabold text-plum-900 dark:text-cream">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                        {item.description}
                      </p>
                    </article>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* Contact & Instagram Section */}
        <section className="py-14 sm:py-18 bg-[#f8f9f6] dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="rounded-[32px] border border-plum-800/8 bg-white p-6 shadow-[var(--shadow-soft)] sm:p-10 dark:border-cream/12 dark:bg-plum-900/80">
              <div className="grid items-stretch gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
                  <div>
                    <p className="text-sm font-bold text-mint-700 dark:text-mint-200">
                      پشتیبانی و ارتباط با ما
                    </p>
                    <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                      همیشه کنار شما هستیم
                    </h2>
                    <p className="mt-3 text-sm leading-8 text-plum-800/74 dark:text-cream/74">
                      برای دریافت پشتیبانی، پیگیری درخواست‌ها یا همکاری با تیم هاپگو می‌توانید
                      به‌صورت مستقیم با شماره تماس یا ایمیل رسمی ما در ارتباط باشید و همچنین ما را در
                      اینستاگرام دنبال کنید.
                    </p>
                  </div>

                  <div className="overflow-hidden rounded-3xl bg-cream-soft">
                    <img
                      src={MEDIA.womanHomeDog}
                      alt="صاحب سگ در خانه همراه دوست پشمالویش"
                      referrerPolicy="no-referrer"
                      className="aspect-[16/10] w-full object-cover object-top"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-center gap-4">
                  {/* Phone */}
                  <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-plum-800/8 bg-[#f4f6f2] p-5 sm:flex-row sm:items-center dark:border-cream/10 dark:bg-plum-950/75">
                    <div className="flex items-center gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                        <Phone className="h-5.5 w-5.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-plum-800/65 dark:text-cream/65">
                          شماره تماس پشتیبانی
                        </p>
                        <a
                          href={`tel:${HOPGO_CONTACT_PHONE}`}
                          dir="ltr"
                          className="mt-0.5 inline-block select-all text-xl font-extrabold tracking-wide tabular-nums text-plum-900 hover:text-coral-700 dark:text-cream dark:hover:text-coral"
                        >
                          {HOPGO_CONTACT_PHONE}
                        </a>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => void handleCopy(HOPGO_CONTACT_PHONE, 'phone')}
                      className="w-full sm:w-auto shrink-0"
                    >
                      {copiedField === 'phone' ? (
                        <>
                          <Check className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>کپی شماره</span>
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Email */}
                  <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-plum-800/8 bg-[#f4f6f2] p-5 sm:flex-row sm:items-center dark:border-cream/10 dark:bg-plum-950/75">
                    <div className="flex items-center gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                        <Mail className="h-5.5 w-5.5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-plum-800/65 dark:text-cream/65">
                          ایمیل رسمی
                        </p>
                        <p
                          dir="ltr"
                          className="mt-0.5 select-all text-xl font-extrabold tracking-tight text-plum-900 dark:text-cream"
                        >
                          {HOPGO_CONTACT_EMAIL}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => void handleCopy(HOPGO_CONTACT_EMAIL, 'email')}
                      className="w-full sm:w-auto shrink-0"
                    >
                      {copiedField === 'email' ? (
                        <>
                          <Check className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>کپی ایمیل</span>
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Instagram */}
                  <a
                    href={HOPGO_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between gap-4 rounded-[24px] border border-plum-800/8 bg-[#f4f6f2] p-5 transition-colors hover:border-coral/40 sm:flex-row sm:items-center dark:border-cream/10 dark:bg-plum-950/75 dark:hover:border-coral/40"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-coral-50 text-coral-600 transition-colors group-hover:bg-coral-600 group-hover:text-white dark:bg-coral/20 dark:text-coral">
                        <Instagram className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-plum-800/65 dark:text-cream/65">
                          اینستاگرام رسمی هاپگو
                        </p>
                        <p
                          dir="ltr"
                          className="mt-0.5 text-lg font-extrabold text-plum-900 dark:text-cream"
                        >
                          @hopgo_ir
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-white px-5 text-sm font-bold text-plum-900 shadow-xs transition-colors group-hover:text-coral-700 whitespace-nowrap shrink-0 dark:bg-plum-900 dark:text-cream dark:group-hover:text-coral">
                      <span>مشاهده پیج</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>
                </div>
              </div>
            </RevealSection>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
