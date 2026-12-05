import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Cpu, Laptop, ShieldCheck, Wrench } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { ProductImage } from '@/src/components/ProductImage';
import { STUDIO_IMAGES } from '@/src/data/laptops';
import { STORE_PILLARS } from '@/src/data/storeInfo';
import { toPersianDigits } from '@/src/utils/format';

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

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-sm font-semibold text-accent-ink">درباره easy1</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-ink leading-snug">
              انتخاب سخت‌افزار بر پایه مهندسی، نه حدس و گمان
            </h1>
            <p className="text-base text-ink-muted leading-relaxed">
              فروشگاه easy1 با هدف ساده‌سازی فرآیند انتخاب و خرید لپ‌تاپ و اسمبل سیستم‌های تخصصی
              شکل گرفت. ما به جای ارائه لیست‌های گیج‌کننده و قیمت‌های غیرواقعی، تمرکز خود را بر
              مشاوره فنی دقیق، بررسی سازگاری واقعی قطعات و اعلام قیمت شفاف لحظه‌ای گذاشته‌ایم.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/build">
                <Button>
                  <Cpu className="w-4 h-4" />
                  <span>اسمبل آنلاین کیس</span>
                </Button>
              </Link>
              <Link to="/laptops">
                <Button variant="outline">
                  <Laptop className="w-4 h-4" />
                  <span>مشاهده لپ‌تاپ‌ها</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-line bg-surface-muted shadow-card">
              <ProductImage
                src={STUDIO_IMAGES.pcChassis}
                alt="نمونه سیستم اسمبل‌شده مهندسی در easy1"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card>
            <p className="text-3xl font-extrabold text-ink tabular-nums">
              +{toPersianDigits(1500)}
            </p>
            <p className="mt-2 text-sm text-ink-muted">سیستم اسمبل‌شده و تست‌شده برای استودیوها و گیمرها</p>
          </Card>
          <Card>
            <p className="text-3xl font-extrabold text-ink tabular-nums">
              {toPersianDigits(24)} ساعت
            </p>
            <p className="mt-2 text-sm text-ink-muted">تست پایداری حرارتی و بار کامل پیش از تحویل کیس</p>
          </Card>
          <Card>
            <p className="text-3xl font-extrabold text-ink tabular-nums">
              {toPersianDigits(100)}٪
            </p>
            <p className="mt-2 text-sm text-ink-muted">تضمین اصالت فیزیکی کالا و گارانتی معتبر</p>
          </Card>
        </div>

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
