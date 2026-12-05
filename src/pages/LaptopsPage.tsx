import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCompareList } from '@/src/hooks/useCompareList';
import { Button } from '@/src/components/Button';
import { LaptopCard } from '@/src/components/LaptopCard';
import { LaptopCardSkeleton } from '@/src/components/Skeleton';
import { LAPTOPS } from '@/src/data/laptops';
import { useSimulatedLoading } from '@/src/hooks/useSimulatedLoading';
import type { CpuFamily, GpuTier, LaptopBrand, LaptopUseCase } from '@/src/types';
import { USE_CASE_LABELS, toPersianDigits } from '@/src/utils/format';

const ALL_BRANDS: LaptopBrand[] = ['Apple', 'Asus', 'Lenovo', 'Dell', 'HP', 'MSI', 'Acer'];
const ALL_USE_CASES: LaptopUseCase[] = ['gaming', 'design', 'office', 'student'];
const ALL_CPU_FAMILIES: CpuFamily[] = [
  'Apple M4',
  'Apple M3',
  'Intel Core Ultra',
  'Intel Core i9',
  'Intel Core i7',
  'Intel Core i5',
  'AMD Ryzen 7',
];

const GPU_TIER_LABELS: Record<GpuTier, string> = {
  integrated: 'گرافیک مجتمع (آنبورد)',
  entry: 'RTX 4060 (گیمینگ و مهندسی)',
  mid: 'RTX 4060/4070 & Apple Pro',
  flagship: 'RTX 4080 (رندرینگ سنگین)',
};

export function LaptopsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { compareLaptops } = useCompareList();

  const query = searchParams.get('q') ?? '';
  const brand = searchParams.get('brand') ?? '';
  const useCase = searchParams.get('useCase') ?? '';
  const cpuFamily = searchParams.get('cpu') ?? '';
  const minRam = searchParams.get('ram') ?? '';
  const minStorage = searchParams.get('storage') ?? '';
  const screenRange = searchParams.get('screen') ?? '';
  const gpuTier = searchParams.get('gpu') ?? '';
  const sortBy = searchParams.get('sort') === 'popular' ? 'popular' : 'newest';

  const loadingKey = searchParams.toString();
  const isLoading = useSimulatedLoading(loadingKey, 160);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const hasActiveFilters = Boolean(
    query || brand || useCase || cpuFamily || minRam || minStorage || screenRange || gpuTier
  );

  const filteredLaptops = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    const list = LAPTOPS.filter((laptop) => {
      if (brand && laptop.brand !== brand) return false;
      if (useCase && laptop.useCase !== useCase) return false;
      if (cpuFamily && laptop.cpuFamily !== cpuFamily) return false;
      if (minRam && laptop.ramGb < Number(minRam)) return false;
      if (minStorage && laptop.storageGb < Number(minStorage)) return false;
      if (gpuTier && laptop.gpuTier !== gpuTier) return false;
      if (screenRange === 'compact' && laptop.screenSizeInch > 14.5) return false;
      if (screenRange === 'large' && laptop.screenSizeInch <= 14.5) return false;
      if (qLower) {
        const haystack =
          `${laptop.titleFa} ${laptop.modelName} ${laptop.brand} ${laptop.cpu} ${laptop.gpu}`.toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') {
        return b.popularityScore - a.popularityScore;
      }
      return b.releaseOrder - a.releaseOrder;
    });
  }, [query, brand, useCase, cpuFamily, minRam, minStorage, screenRange, gpuTier, sortBy]);

  const filterForm = (
    <div className="space-y-5">
      <div>
        <label htmlFor="laptop-search" className="block text-xs font-semibold text-ink-muted mb-1.5">
          جستجوی مدل یا قطعه
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="laptop-search"
            type="text"
            value={query}
            onChange={(e) => updateFilter('q', e.target.value)}
            placeholder="مثلاً MacBook یا RTX 4070"
            className="w-full h-10 pr-9 pl-3 rounded-xl bg-surface border border-line text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      <div>
        <label htmlFor="filter-brand" className="block text-xs font-semibold text-ink-muted mb-1.5">
          برند
        </label>
        <select
          id="filter-brand"
          value={brand}
          onChange={(e) => updateFilter('brand', e.target.value)}
          className="w-full h-10 px-3 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">همه برندها</option>
          {ALL_BRANDS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-usecase" className="block text-xs font-semibold text-ink-muted mb-1.5">
          کاربری
        </label>
        <select
          id="filter-usecase"
          value={useCase}
          onChange={(e) => updateFilter('useCase', e.target.value)}
          className="w-full h-10 px-3 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">همه کاربری‌ها</option>
          {ALL_USE_CASES.map((uc) => (
            <option key={uc} value={uc}>
              {USE_CASE_LABELS[uc]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-cpu" className="block text-xs font-semibold text-ink-muted mb-1.5">
          پردازنده (CPU)
        </label>
        <select
          id="filter-cpu"
          value={cpuFamily}
          onChange={(e) => updateFilter('cpu', e.target.value)}
          className="w-full h-10 px-3 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">همه پردازنده‌ها</option>
          {ALL_CPU_FAMILIES.map((cpu) => (
            <option key={cpu} value={cpu}>
              {cpu}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="filter-ram" className="block text-xs font-semibold text-ink-muted mb-1.5">
            حداقل رم
          </label>
          <select
            id="filter-ram"
            value={minRam}
            onChange={(e) => updateFilter('ram', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">همه</option>
            <option value="16">{toPersianDigits(16)} گیگ+</option>
            <option value="24">{toPersianDigits(24)} گیگ+</option>
            <option value="32">{toPersianDigits(32)} گیگ+</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-storage"
            className="block text-xs font-semibold text-ink-muted mb-1.5"
          >
            حافظه SSD
          </label>
          <select
            id="filter-storage"
            value={minStorage}
            onChange={(e) => updateFilter('storage', e.target.value)}
            className="w-full h-10 px-2.5 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">همه</option>
            <option value="512">{toPersianDigits(512)} گیگ+</option>
            <option value="1000">{toPersianDigits(1)} ترابایت+</option>
            <option value="2000">{toPersianDigits(2)} ترابایت</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="filter-screen" className="block text-xs font-semibold text-ink-muted mb-1.5">
          اندازه نمایشگر
        </label>
        <select
          id="filter-screen"
          value={screenRange}
          onChange={(e) => updateFilter('screen', e.target.value)}
          className="w-full h-10 px-3 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">همه ابعاد</option>
          <option value="compact">۱۳ تا ۱۴ اینچ (سبک و قابل حمل)</option>
          <option value="large">۱۵.۶ تا ۱۶.۳ اینچ (بزرگ)</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-gpu" className="block text-xs font-semibold text-ink-muted mb-1.5">
          کارت گرافیک (GPU)
        </label>
        <select
          id="filter-gpu"
          value={gpuTier}
          onChange={(e) => updateFilter('gpu', e.target.value)}
          className="w-full h-10 px-3 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">همه گرافیک‌ها</option>
          {(Object.keys(GPU_TIER_LABELS) as GpuTier[]).map((tier) => (
            <option key={tier} value={tier}>
              {GPU_TIER_LABELS[tier]}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" size="sm" fullWidth onClick={resetFilters}>
          <RotateCcw className="w-4 h-4" />
          <span>پاک کردن فیلترها</span>
        </Button>
      )}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>لپ‌تاپ‌ها | فروشگاه تخصصی easy1</title>
        <meta
          name="description"
          content="مشاهده و فیلتر تخصصی لپ‌تاپ‌های اپل، ایسوس، لنوو، دل، اچ‌پی، ام‌اس‌آی و ایسر با امکان استعلام قیمت لحظه‌ای در easy1."
        />
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">لپ‌تاپ‌های تخصصی</h1>
            <p className="mt-1.5 text-sm text-ink-muted tabular-nums">
              نمایش {toPersianDigits(filteredLaptops.length)} مدل از{' '}
              {toPersianDigits(LAPTOPS.length)} لپ‌تاپ موجود برای استعلام
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/compare"
              className="inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-xl border border-line bg-surface text-xs sm:text-sm font-medium text-ink hover:bg-surface-muted transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4 text-accent-ink" />
              <span>مقایسه لپ‌تاپ‌ها</span>
              {compareLaptops.length > 0 && (
                <span className="tabular-nums font-bold text-accent-ink">
                  ({toPersianDigits(compareLaptops.length)})
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 min-h-10 px-4 py-2 rounded-xl border border-line bg-surface text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>فیلترها</span>
            </button>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-muted border border-line">
              <button
                type="button"
                onClick={() => updateFilter('sort', 'newest')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  sortBy === 'newest'
                    ? 'bg-surface text-ink shadow-soft'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                جدیدترین
              </button>
              <button
                type="button"
                onClick={() => updateFilter('sort', 'popular')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  sortBy === 'popular'
                    ? 'bg-surface text-ink shadow-soft'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                محبوب‌ترین
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-line bg-surface p-5 sticky top-24">
            <h2 className="text-sm font-bold text-ink mb-4">فیلتر پیشرفته</h2>
            {filterForm}
          </aside>

          {/* Results Grid */}
          <div className="lg:col-span-9">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <LaptopCardSkeleton key={idx} />
                ))}
              </div>
            ) : filteredLaptops.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center space-y-4">
                <p className="text-lg font-bold text-ink">
                  لپ‌تاپی با این فیلترها پیدا نشد
                </p>
                <p className="text-sm text-ink-muted max-w-md mx-auto">
                  فیلترهای انتخابی را تغییر دهید یا از دکمه زیر برای نمایش همه مدل‌ها استفاده کنید.
                </p>
                <Button variant="outline" onClick={resetFilters}>
                  <RotateCcw className="w-4 h-4" />
                  <span>نمایش همه لپ‌تاپ‌ها</span>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredLaptops.map((laptop) => (
                  <LaptopCard key={laptop.id} laptop={laptop} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-full h-full bg-surface border-r border-line p-5 overflow-y-auto shadow-card">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-line">
              <h2 className="text-base font-bold text-ink">فیلتر لپ‌تاپ‌ها</h2>
              <button
                type="button"
                aria-label="بستن فیلترها"
                onClick={() => setMobileFiltersOpen(false)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterForm}
          </div>
        </div>
      )}
    </>
  );
}
