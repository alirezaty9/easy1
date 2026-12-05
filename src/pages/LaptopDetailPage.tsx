import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftRight, ArrowRight, Bookmark, Check, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { useInquiryModal } from '@/src/components/InquiryModal';
import { LaptopCard } from '@/src/components/LaptopCard';
import { ProductImage } from '@/src/components/ProductImage';
import { SpecTable } from '@/src/components/SpecTable';
import { LAPTOPS } from '@/src/data/laptops';
import { useCompareList } from '@/src/hooks/useCompareList';
import { useInquiryList } from '@/src/hooks/useInquiryList';
import type { LaptopSpecItem } from '@/src/types';
import { USE_CASE_LABELS, formatStorageCapacity, toPersianDigits } from '@/src/utils/format';

export function LaptopDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const laptop = LAPTOPS.find((item) => item.slug === slug);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const { openInquiry } = useInquiryModal();
  const { addLaptop, hasLaptop } = useInquiryList();
  const { toggleCompare, isInCompare } = useCompareList();

  if (!laptop) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-5">
        <Helmet>
          <title>مدل مورد نظر یافت نشد | easy1</title>
        </Helmet>
        <h1 className="text-2xl font-bold text-ink">لپ‌تاپ مورد نظر پیدا نشد</h1>
        <p className="text-sm text-ink-muted">
          ممکن است آدرس اشتباه باشد یا این مدل از لیست فعلی خارج شده باشد.
        </p>
        <Link to="/laptops">
          <Button>بازگشت به لیست لپ‌تاپ‌ها</Button>
        </Link>
      </div>
    );
  }

  const saved = hasLaptop(laptop.id);
  const compared = isInCompare(laptop.id);
  const activeImage = laptop.images[activeImageIdx] ?? laptop.images[0] ?? '';

  const specRows: LaptopSpecItem[] = [
    { label: 'برند و مدل دقیق', value: `${laptop.brand} · ${laptop.modelName}` },
    { label: 'کاربری پیشنهادی', value: USE_CASE_LABELS[laptop.useCase] },
    { label: 'پردازنده (CPU)', value: laptop.cpu },
    { label: 'حافظه رم (RAM)', value: `${toPersianDigits(laptop.ramGb)} گیگابایت ${laptop.ramType}` },
    {
      label: 'حافظه ذخیره‌سازی',
      value: `${formatStorageCapacity(laptop.storageGb)} (${laptop.storageType})`,
    },
    { label: 'کارت گرافیک (GPU)', value: laptop.gpu },
    {
      label: 'صفحه‌نمایش',
      value: `${toPersianDigits(laptop.screenSizeInch)} اینچ · ${laptop.displaySpec} · ${toPersianDigits(laptop.refreshRateHz)} هرتز`,
    },
    { label: 'درگاه‌ها و اتصالات', value: laptop.ports.join(' ، ') },
    { label: 'ظرفیت باتری', value: `${toPersianDigits(laptop.batteryWh)} وات‌ساعت` },
    { label: 'وزن', value: `${toPersianDigits(laptop.weightKg)} کیلوگرم` },
    { label: 'سیستم‌عامل', value: laptop.os },
    { label: 'گارانتی', value: laptop.warrantyFa },
  ];

  const similarLaptops = LAPTOPS.filter(
    (item) => item.id !== laptop.id && (item.useCase === laptop.useCase || item.brand === laptop.brand)
  ).slice(0, 3);

  return (
    <>
      <Helmet>
        <title>{laptop.titleFa} | فروشگاه easy1</title>
        <meta
          name="description"
          content={`${laptop.titleFa} با پردازنده ${laptop.cpu} و رم ${laptop.ramGb} گیگابایت. استعلام قیمت لحظه‌ای و مشاوره تخصصی در easy1.`}
        />
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <nav aria-label="مسیر صفحه" className="mb-6">
          <Link
            to="/laptops"
            className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به لپ‌تاپ‌ها</span>
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-line bg-surface-muted shadow-soft">
              <ProductImage src={activeImage} alt={laptop.titleFa} className="w-full h-full" />
            </div>

            {laptop.images.length > 1 && (
              <div className="flex items-center gap-3">
                {laptop.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`تصویر ${toPersianDigits(idx + 1)}`}
                    className={`w-24 aspect-[4/3] rounded-xl overflow-hidden border transition-all cursor-pointer ${
                      activeImageIdx === idx
                        ? 'border-accent ring-2 ring-accent/30'
                        : 'border-line opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductImage src={img} alt={`${laptop.titleFa} نمای ${idx + 1}`} className="w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Product Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
                <span className="text-ink font-semibold">{laptop.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{USE_CASE_LABELS[laptop.useCase]}</span>
                <span aria-hidden="true">·</span>
                <span>{laptop.modelName}</span>
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-ink">
                {laptop.titleFa}
              </h1>
              <p className="mt-2.5 text-base text-ink-muted leading-relaxed">{laptop.taglineFa}</p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
              <h2 className="text-sm font-bold text-ink">ویژگی‌های کلیدی</h2>
              <ul className="space-y-2.5">
                {laptop.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                    <CheckCircle2 className="w-4 h-4 text-accent-ink shrink-0 mt-1" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-surface-muted p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm text-ink">
                <ShieldCheck className="w-4 h-4 text-success shrink-0" />
                <span>{laptop.warrantyFa} · استعلام قیمت و موجودی لحظه‌ای</span>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={() => openInquiry({ kind: 'laptop', laptop })}
                >
                  استعلام قیمت
                </Button>
                <Button
                  size="lg"
                  variant={saved ? 'secondary' : 'outline'}
                  onClick={() => addLaptop(laptop)}
                >
                  {saved ? <Check className="w-4 h-4 text-success" /> : <Bookmark className="w-4 h-4" />}
                  <span>{saved ? 'در لیست استعلام' : 'افزودن به استعلام'}</span>
                </Button>
                <Button
                  size="lg"
                  variant={compared ? 'secondary' : 'outline'}
                  onClick={() => toggleCompare(laptop.id)}
                  aria-pressed={compared}
                >
                  <ArrowLeftRight className={`w-4 h-4 ${compared ? 'text-accent-ink' : ''}`} />
                  <span>{compared ? 'در لیست مقایسه' : 'مقایسه'}</span>
                </Button>
              </div>
            </div>

            <div className="pt-2">
              <h2 className="text-lg font-bold text-ink mb-4">مشخصات فنی کامل</h2>
              <SpecTable rows={specRows} caption={`جدول مشخصات فنی ${laptop.titleFa}`} />
            </div>
          </div>
        </div>

        {/* Similar Laptops */}
        {similarLaptops.length > 0 && (
          <section className="mt-16 pt-12 border-t border-line">
            <h2 className="text-xl sm:text-2xl font-bold text-ink mb-6">مدل‌های مشابه</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similarLaptops.map((item) => (
                <LaptopCard key={item.id} laptop={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
