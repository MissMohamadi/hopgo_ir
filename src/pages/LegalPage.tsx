import { ArrowLeft, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HOPGO_CONTACT_EMAIL, HOPGO_CONTACT_PHONE } from '@/src/content/contact';
import { PRIVACY_POLICY } from '@/src/content/legal';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';

interface LegalPageProps {
  kind?: 'terms' | 'privacy';
}

export default function LegalPage({ kind: _kind = 'privacy' }: LegalPageProps) {
  const doc = PRIVACY_POLICY;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* Header band matching site aesthetic */}
        <section className="hopgo-mesh-light pt-10 pb-12 sm:pt-14 sm:pb-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
            <div className="mx-auto inline-flex h-13 w-13 items-center justify-center rounded-2xl bg-white text-mint-700 shadow-[var(--shadow-soft)] dark:bg-plum-900 dark:text-mint-200">
              <ShieldCheck className="h-6.5 w-6.5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-[clamp(1.9rem,3.8vw,2.75rem)] font-extrabold leading-[1.26] text-plum-900 dark:text-cream text-balance">
              {doc.title}
            </h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-plum-800/74 sm:text-base dark:text-cream/74">
              {doc.subtitle}
            </p>
            <p className="mt-3 text-xs font-semibold text-plum-800/58 dark:text-cream/58">
              آخرین به‌روزرسانی: {doc.lastUpdatedJalali}
            </p>
          </div>
        </section>

        {/* Policy & General Rules Document */}
        <section className="py-12 sm:py-16 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="rounded-[32px] border border-plum-800/8 bg-[#f8f9f6] p-6 shadow-[var(--shadow-soft)] sm:p-10 dark:border-cream/12 dark:bg-plum-900/70">
              <div className="rounded-2xl border border-mint/25 bg-white p-4.5 text-sm leading-7 text-plum-900 dark:border-mint/20 dark:bg-plum-950/75 dark:text-cream">
                {doc.draftNotice}
              </div>

              <div className="mt-8 divide-y divide-plum-800/8 dark:divide-cream/10">
                {doc.sections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="space-y-3 py-6 first:pt-0 last:pb-0"
                  >
                    <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm leading-8 text-plum-800/78 sm:text-[15px] dark:text-cream/78"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </section>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-4 border-t border-plum-800/10 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-cream/10">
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

                <Link
                  to="/"
                  className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-bold text-mint-700 hover:text-coral-700 whitespace-nowrap shrink-0 dark:text-mint-200 dark:hover:text-coral"
                >
                  <span>بازگشت به صفحه‌ی اصلی</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
