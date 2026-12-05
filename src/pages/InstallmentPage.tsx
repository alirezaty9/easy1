import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Phone } from 'lucide-react';
import { FaqList } from '@/src/components/FaqList';
import { PAGE_HERO_ACTION_CLASS, PageHero } from '@/src/components/PageHero';
import { ShareLinks } from '@/src/components/ShareLinks';
import {
  FAQ_SECTION_ID,
  INSTALLMENT_FAQS,
  INSTALLMENT_SUPPORT,
  LENDERS,
  LENDERS_SECTION_ID,
  PURCHASE_STEPS,
  QUICK_STEPS,
  type InstallmentStep,
} from '@/src/data/installment';
import { STUDIO_IMAGES } from '@/src/data/laptops';
import { STORE_INFO } from '@/src/data/storeInfo';
import { LenderCard } from '@/src/features/installment/LenderCard';
import { formatNumber } from '@/src/utils/format';

const PAGE_TITLE = 'خرید اقساطی';

const STEP_LINK_CLASS =
  'mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline';

function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-ink sm:text-3xl">{title}</h2>
      {description && <p className="mt-2 text-sm text-ink-muted">{description}</p>}
    </div>
  );
}

function StepNumber({ value }: { value: number }) {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-on-accent tabular-nums">
      {formatNumber(value)}
    </span>
  );
}

function QuickStepsRow({ steps }: { steps: InstallmentStep[] }) {
  return (
    <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((step, index) => (
        <li key={step.title}>
          <StepNumber value={index + 1} />
          <h3 className="mt-4 text-base font-bold text-ink">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

export function InstallmentPage() {
  return (
    <>
      <Helmet>
        <title>خرید اقساطی لپ‌تاپ و کامپیوتر | easy1</title>
        <meta
          name="description"
          content="خرید اقساطی لپ‌تاپ، سیستم اسمبل‌شده و قطعات کامپیوتر از ایزی‌وان با اعتبار دیجی‌پی، GSMPay، ازکی و جت‌وام، بدون پیش‌پرداخت."
        />
      </Helmet>

      <PageHero
        title={PAGE_TITLE}
        image={STUDIO_IMAGES.businessSlate}
        description="لپ‌تاپ، کیس اسمبل‌شده و قطعات را با اعتبار پلتفرم‌های طرف قرارداد ایزی‌وان، قسطی و بدون پیش‌پرداخت بخرید."
      >
        <a href={INSTALLMENT_SUPPORT.phoneHref} className={PAGE_HERO_ACTION_CLASS}>
          <Phone className="h-4 w-4 text-accent-ink" />
          <span>مشاوره اقساط:</span>
          <span dir="ltr">{INSTALLMENT_SUPPORT.phoneDisplay}</span>
        </a>
        <ShareLinks title={PAGE_TITLE} />
      </PageHero>

      <div className="mx-auto max-w-6xl space-y-20 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section>
          <SectionTitle title="مراحل خرید اقساطی" />
          <QuickStepsRow steps={QUICK_STEPS} />
        </section>

        <section id={LENDERS_SECTION_ID} className="scroll-mt-24">
          <SectionTitle
            title="همکاری با معتبرترین اعتباردهنده‌ها"
            description="برای خریدی آسون، امن و بدون دغدغه."
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {LENDERS.map((lender) => (
              <LenderCard key={lender.id} lender={lender} />
            ))}
          </div>
        </section>

        <section>
          <SectionTitle title="مراحل خرید اقساطی از ایزی‌وان" />
          <ol className="space-y-0">
            {PURCHASE_STEPS.map((step, index) => (
              <li key={step.title} className="relative flex gap-5 pb-10 last:pb-0">
                {index < PURCHASE_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-[17px] top-10 bottom-0 w-0.5 bg-line"
                  />
                )}
                <StepNumber value={index + 1} />
                <div className="pt-1">
                  <h3 className="text-base font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                    {step.description}
                  </p>
                  {step.link &&
                    (step.link.to.startsWith('#') ? (
                      <a href={step.link.to} className={STEP_LINK_CLASS}>
                        <span>{step.link.label}</span>
                        <ArrowLeft className="h-4 w-4" />
                      </a>
                    ) : (
                      <Link to={step.link.to} className={STEP_LINK_CLASS}>
                        <span>{step.link.label}</span>
                        <ArrowLeft className="h-4 w-4" />
                      </Link>
                    ))}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-accent-subtle p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-ink">سوالی درباره خرید اقساطی دارید؟</h2>
            <p className="mt-2 text-sm text-ink-muted">
              پشتیبانان ایزی‌وان برای پاسخ به سوالات فروش اقساطی آماده هستند.
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-ink-muted">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-accent-ink" />
                <span>{STORE_INFO.addressFa}</span>
              </li>
              {STORE_INFO.workingHoursFa.map((slot) => (
                <li key={slot.days} className="flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-accent-ink" />
                  <span>
                    {slot.days} {slot.hours}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <a
            href={INSTALLMENT_SUPPORT.phoneHref}
            className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl bg-accent px-6 text-base font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            <Phone className="h-5 w-5" />
            <span dir="ltr">{INSTALLMENT_SUPPORT.phoneDisplay}</span>
          </a>
        </section>

        <section id={FAQ_SECTION_ID} className="mx-auto max-w-4xl scroll-mt-24">
          <SectionTitle title="سوالات متداول" />
          <FaqList items={INSTALLMENT_FAQS} />
        </section>
      </div>
    </>
  );
}
