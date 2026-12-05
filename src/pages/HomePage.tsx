import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Cpu, Laptop as LaptopIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { ProductImage } from '@/src/components/ProductImage';
import { STUDIO_IMAGES } from '@/src/data/laptops';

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
];

export function HomePage() {
  return (
    <>
      <Helmet>
        <title>easy1 | فروشگاه تخصصی لپ‌تاپ و اسمبل آنلاین سیستم</title>
        <meta
          name="description"
          content="فروشگاه تخصصی لپ‌تاپ‌های مهندسی، گیمینگ و اداری و اسمبل آنلاین کیس easy1 با بررسی دقیق سازگاری قطعات و استعلام قیمت لحظه‌ای."
        />
      </Helmet>

      <section className="relative flex min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <ProductImage
            src={STUDIO_IMAGES.heroWorkstation}
            alt="لپ‌تاپ و کیس اسمبل‌شده در استودیو easy1"
            className="h-full w-full object-left lg:object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-canvas via-canvas/90 to-canvas/30 sm:via-canvas/80 sm:to-canvas/10"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.2] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            سیستمی که می‌خواهی، بدون دردسر.
          </h1>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            {HERO_ACTIONS.map(({ to, label, icon: Icon, variant }) => (
              <Link key={to} to={to} tabIndex={-1}>
                <Button size="lg" variant={variant}>
                  <Icon className="h-5 w-5" />
                  <span>{label}</span>
                </Button>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>
    </>
  );
}
