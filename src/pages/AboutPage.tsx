import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Cpu, Laptop, ShieldCheck, Wrench } from 'lucide-react';
import { Card } from '@/src/components/Card';
import { PAGE_HERO_ACTION_CLASS, PageHero } from '@/src/components/PageHero';
import { STUDIO_IMAGES } from '@/src/data/laptops';
import { STORE_PILLARS } from '@/src/data/storeInfo';
import { formatNumber } from '@/src/utils/format';

const HERO_LINKS = [
  { to: '/build', label: 'اسمبل آنلاین کیس', icon: Cpu },
  { to: '/laptops', label: 'مشاهده لپ‌تاپ‌ها', icon: Laptop },
];

const STATS = [
  { value: `+${formatNumber(1500)}`, label: 'سیستم اسمبل‌شده و تست‌شده برای استودیوها و گیمرها' },
  { value: `${formatNumber(24)} ساعت`, label: 'تست پایداری حرارتی و بار کامل پیش از تحویل کیس' },
  { value: `${formatNumber(100)}٪`, label: 'تضمین اصالت فیزیکی کالا و گارانتی معتبر' },
];

export function AboutPage() {
  return (
    <>
      <Helmet>
        <title>درباره ما | فروشگاه تخصصی easy1</title>
        <meta
          name="description"
          content="آشنایی با تیم مهندسی و فروشگاه تخصصی easy1؛ عرضه مستقیم لپ‌تاپ‌های حرفه‌ای و اسمبل سفارشی سیستم با تست کامل."
        />
      </Helmet>

      <PageHero
        title="انتخاب سخت‌افزار بر پایه مهندسی، نه حدس و گمان"
        image={STUDIO_IMAGES.pcChassis}
        description="easy1 ساخته شد تا خرید لپ‌تاپ و اسمبل سیستم ساده شود: به جای لیست‌های گیج‌کننده، مشاوره فنی دقیق، بررسی واقعی سازگاری قطعات و قیمت شفاف همان روز."
      >
        {HERO_LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={PAGE_HERO_ACTION_CLASS}
          >
            <Icon className="h-4 w-4 text-accent-ink" />
            <span>{label}</span>
          </Link>
        ))}
      </PageHero>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-14">
        <dl className="grid grid-cols-1 gap-8 border-b border-line pb-12 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label} className="border-r-4 border-accent pr-5">
              <dt className="sr-only">{stat.label}</dt>
              <dd className="text-4xl font-extrabold text-accent-ink tabular-nums">{stat.value}</dd>
              <dd className="mt-2 text-sm leading-relaxed text-ink-muted">{stat.label}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {STORE_PILLARS.map((pillar, idx) => (
            <Card key={pillar.id} className="flex items-start gap-4">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-subtle text-accent-ink">
                {idx % 2 === 0 ? <ShieldCheck className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
              </div>
              <div>
                <h2 className="text-base font-bold text-ink">{pillar.titleFa}</h2>
                <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                  {pillar.descriptionFa}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
