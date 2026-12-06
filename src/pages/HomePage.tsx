import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowLeftRight,
  Cpu,
  HandCoins,
  Headset,
  Laptop as LaptopIcon,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { FaqList } from '@/src/components/FaqList';
import { LaptopCard } from '@/src/components/LaptopCard';
import { ProductImage } from '@/src/components/ProductImage';
import { LaptopCardSkeleton } from '@/src/components/Skeleton';
import { LAPTOPS, STUDIO_IMAGES } from '@/src/data/laptops';
import { HOME_FAQS, STORE_PILLARS } from '@/src/data/storeInfo';
import { useSimulatedLoading } from '@/src/hooks/useSimulatedLoading';
import type { LaptopBrand } from '@/src/types';

interface HeroAction {
  to: string;
  label: string;
  icon: LucideIcon;
  variant: 'primary' | 'outline';
}

const HERO_ACTIONS: HeroAction[] = [
  { to: '/laptops', label: 'خرید لپ‌تاپ', icon: LaptopIcon, variant: 'primary' },
  { to: '/compare', label: 'مقایسه مدل‌ها', icon: ArrowLeftRight, variant: 'outline' },
  { to: '/build', label: 'اسمبل آنلاین کیس', icon: Cpu, variant: 'outline' },
  { to: '/installment', label: 'خرید اقساطی', icon: HandCoins, variant: 'outline' },
];

const BRANDS: LaptopBrand[] = ['Apple', 'Asus', 'Lenovo', 'Dell', 'HP', 'MSI', 'Acer'];

const PILLAR_ICONS: Record<string, LucideIcon> = {
  warranty: ShieldCheck,
  consultation: Headset,
  testing: Wrench,
  delivery: Truck,
};

const FEATURED_COUNT = 6;

export function HomePage() {
  const isLoading = useSimulatedLoading('home-featured', 180);
  const featuredLaptops = LAPTOPS.filter((item) => item.isFeatured).slice(0, FEATURED_COUNT);

  return (
    <>
      <Helmet>
        <title>easy1 | فروشگاه تخصصی لپ‌تاپ و اسمبل آنلاین سیستم</title>
        <meta
          name="description"
          content="فروشگاه تخصصی لپ‌تاپ‌های مهندسی، گیمینگ و اداری و اسمبل آنلاین کیس easy1 با بررسی دقیق سازگاری قطعات و استعلام قیمت لحظه‌ای."
        />
      </Helmet>

      <section className="relative flex min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden border-b border-line">
        <div className="absolute inset-0 z-0">
          <ProductImage
            src={STUDIO_IMAGES.heroWorkstation}
            alt="لپ‌تاپ و کیس اسمبل‌شده در استودیو easy1"
            className="h-full w-full"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-canvas/80" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-16 text-center sm:px-6"
        >
          <h1 className="text-4xl font-extrabold leading-[1.3] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            انتخاب سخت،
            <br />
            آسان با ایزی‌وان.
          </h1>

          <div className="mt-10 grid w-full max-w-md grid-cols-2 gap-3 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center">
            {HERO_ACTIONS.map(({ to, label, icon: Icon, variant }) => (
              <Link key={to} to={to} tabIndex={-1} className="block">
                <Button size="lg" variant={variant} fullWidth className="px-3 text-sm sm:px-6 sm:text-base">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{label}</span>
                </Button>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-8">
          <span className="text-xs font-medium text-ink-muted">برندهای منتخب لپ‌تاپ و قطعات</span>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {BRANDS.map((brand) => (
              <Link
                key={brand}
                to={`/laptops?brand=${encodeURIComponent(brand)}`}
                className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                {brand}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">لپ‌تاپ‌های برگزیده</h2>
            <p className="mt-2 text-sm text-ink-muted">
              مدل‌های منتخب مهندسی، گیمینگ و اداری با گارانتی معتبر و امکان استعلام فوری
            </p>
          </div>
          <Link
            to="/laptops"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-accent-ink hover:underline"
          >
            <span>مشاهده همه مدل‌ها</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: FEATURED_COUNT }).map((_, idx) => <LaptopCardSkeleton key={idx} />)
            : featuredLaptops.map((laptop) => <LaptopCard key={laptop.id} laptop={laptop} />)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">چرا easy1؟</h2>
          <p className="mt-2 text-sm text-ink-muted">
            تجربه خرید مطمئن سخت‌افزار با شفافیت فنی و پشتیبانی واقعی
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STORE_PILLARS.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.id] ?? ShieldCheck;
            return (
              <Card key={pillar.id}>
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-subtle text-accent-ink">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-ink">{pillar.titleFa}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{pillar.descriptionFa}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">سوالات متداول</h2>
          <p className="mt-2 text-sm text-ink-muted">
            پاسخ کوتاه به پرسش‌های پرتکرار درباره استعلام قیمت و اسمبل آنلاین
          </p>
        </div>

        <FaqList items={HOME_FAQS} />
      </section>
    </>
  );
}
