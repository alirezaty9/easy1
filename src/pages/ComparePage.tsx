import { PageHero } from '@/src/components/PageHero';
import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  CheckCircle2,
  Laptop as LaptopIcon,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { useInquiryModal } from '@/src/components/InquiryModal';
import { ProductImage } from '@/src/components/ProductImage';
import { LAPTOPS, STUDIO_IMAGES } from '@/src/data/laptops';
import { MAX_COMPARE_ITEMS, useCompareList } from '@/src/hooks/useCompareList';
import { useInquiryList } from '@/src/hooks/useInquiryList';
import type { Laptop } from '@/src/types';
import { USE_CASE_LABELS, formatStorageCapacity, formatNumber } from '@/src/utils/format';

interface CompareRowDef {
  id: string;
  labelFa: string;
  getValue: (laptop: Laptop) => string;
  getCompareKey?: (laptop: Laptop) => string;
}

const COMPARE_ROWS: CompareRowDef[] = [
  {
    id: 'brand',
    labelFa: 'برند و مدل',
    getValue: (l) => `${l.brand} · ${l.modelName}`,
  },
  {
    id: 'useCase',
    labelFa: 'کاربری پیشنهادی',
    getValue: (l) => USE_CASE_LABELS[l.useCase],
  },
  {
    id: 'cpu',
    labelFa: 'پردازنده (CPU)',
    getValue: (l) => l.cpu,
  },
  {
    id: 'ram',
    labelFa: 'حافظه رم (RAM)',
    getValue: (l) => `${formatNumber(l.ramGb)} گیگابایت (${l.ramType})`,
    getCompareKey: (l) => `${l.ramGb}-${l.ramType}`,
  },
  {
    id: 'storage',
    labelFa: 'حافظه ذخیره‌سازی',
    getValue: (l) => `${formatStorageCapacity(l.storageGb)} · ${l.storageType}`,
    getCompareKey: (l) => `${l.storageGb}-${l.storageType}`,
  },
  {
    id: 'gpu',
    labelFa: 'کارت گرافیک (GPU)',
    getValue: (l) => l.gpu,
  },
  {
    id: 'display',
    labelFa: 'صفحه‌نمایش',
    getValue: (l) => `${formatNumber(l.screenSizeInch)} اینچ · ${l.displaySpec}`,
  },
  {
    id: 'refresh',
    labelFa: 'نرخ نوسازی تصویر',
    getValue: (l) => `${formatNumber(l.refreshRateHz)} هرتز`,
    getCompareKey: (l) => String(l.refreshRateHz),
  },
  {
    id: 'ports',
    labelFa: 'درگاه‌ها و اتصالات',
    getValue: (l) => l.ports.join(' ، '),
  },
  {
    id: 'battery',
    labelFa: 'ظرفیت باتری',
    getValue: (l) => `${formatNumber(l.batteryWh)} وات‌ساعت`,
    getCompareKey: (l) => String(l.batteryWh),
  },
  {
    id: 'weight',
    labelFa: 'وزن دستگاه',
    getValue: (l) => `${formatNumber(l.weightKg)} کیلوگرم`,
    getCompareKey: (l) => String(l.weightKg),
  },
  {
    id: 'os',
    labelFa: 'سیستم‌عامل',
    getValue: (l) => l.os,
  },
  {
    id: 'warranty',
    labelFa: 'گارانتی و خدمات',
    getValue: (l) => l.warrantyFa,
  },
];

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    compareLaptops,
    addToCompare,
    removeFromCompare,
    clearCompare,
  } = useCompareList();
  const { openInquiry } = useInquiryModal();
  const { addLaptop, hasLaptop } = useInquiryList();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [selectedAddId, setSelectedAddId] = useState('');

  // Sync URL ?ids=... into compare state on initial visit if present
  useEffect(() => {
    const rawIds = searchParams.get('ids');
    if (!rawIds) return;
    const ids = rawIds
      .split(',')
      .map((s) => s.trim())
      .filter((id) => LAPTOPS.some((l) => l.id === id))
      .slice(0, MAX_COMPARE_ITEMS);
    ids.forEach((id) => addToCompare(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep URL synced when compareLaptops changes
  useEffect(() => {
    if (compareLaptops.length > 0) {
      setSearchParams(
        { ids: compareLaptops.map((l) => l.id).join(',') },
        { replace: true }
      );
    } else if (searchParams.has('ids')) {
      setSearchParams({}, { replace: true });
    }
  }, [compareLaptops, searchParams, setSearchParams]);

  const unselectedLaptops = useMemo(
    () => LAPTOPS.filter((l) => !compareLaptops.some((c) => c.id === l.id)),
    [compareLaptops]
  );

  const handleAddLaptopFromSelect = (id: string) => {
    if (!id) return;
    addToCompare(id);
    setSelectedAddId('');
  };

  const visibleRows = useMemo(() => {
    if (!onlyDifferences || compareLaptops.length < 2) {
      return COMPARE_ROWS;
    }
    return COMPARE_ROWS.filter((row) => {
      const keys = compareLaptops.map((l) =>
        row.getCompareKey ? row.getCompareKey(l) : row.getValue(l)
      );
      return new Set(keys).size > 1;
    });
  }, [onlyDifferences, compareLaptops]);

  return (
    <>
      <Helmet>
        <title>مقایسه تخصصی لپ‌تاپ‌ها | فروشگاه easy1</title>
        <meta
          name="description"
          content="مقایسه دقیق مشخصات فنی چند لپ‌تاپ در کنار هم در فروشگاه تخصصی easy1 برای انتخاب هوشمندانه و استعلام قیمت."
        />
      </Helmet>

      <PageHero
        title="مقایسه مشخصات لپ‌تاپ‌ها"
        image={STUDIO_IMAGES.creatorPro}
        description={`می‌توانید تا ${formatNumber(MAX_COMPARE_ITEMS)} لپ‌تاپ را به‌صورت هم‌زمان از نظر پردازنده، رم، نمایشگر، گرافیک و وزن مقایسه کنید.`}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-line">

          <div className="flex flex-wrap items-center gap-3">
            {compareLaptops.length >= 2 && (
              <button
                type="button"
                onClick={() => setOnlyDifferences((prev) => !prev)}
                className={`min-h-10 px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  onlyDifferences
                    ? 'bg-accent-subtle text-accent-ink border-accent/40'
                    : 'bg-surface text-ink-muted border-line hover:text-ink'
                }`}
              >
                {onlyDifferences ? 'نمایش همه مشخصات' : 'فقط نمایش تفاوت‌ها'}
              </button>
            )}

            {compareLaptops.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCompare}>
                <Trash2 className="w-4 h-4" />
                <span>پاک کردن همه</span>
              </Button>
            )}
          </div>
        </div>

        {/* Selected models + add selector */}
        <Card padding="sm" className="space-y-3">
          <p className="text-sm font-semibold text-ink tabular-nums">
            مدل‌های انتخاب‌شده ({formatNumber(compareLaptops.length)} از{' '}
            {formatNumber(MAX_COMPARE_ITEMS)})
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {compareLaptops.map((laptop) => (
              <span
                key={laptop.id}
                className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent-subtle py-1 pl-1 pr-1"
              >
                <ProductImage
                  src={laptop.images[0] ?? ''}
                  alt=""
                  className="h-7 w-7 rounded-full"
                />
                <span className="text-xs font-semibold text-ink">{laptop.titleFa}</span>
                <button
                  type="button"
                  onClick={() => removeFromCompare(laptop.id)}
                  aria-label={`حذف ${laptop.titleFa} از مقایسه`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface hover:text-danger cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}

            {compareLaptops.length < MAX_COMPARE_ITEMS && unselectedLaptops.length > 0 && (
              <div className="relative">
                <Plus className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent-ink" />
                <select
                  aria-label="افزودن لپ‌تاپ به مقایسه"
                  value={selectedAddId}
                  onChange={(e) => handleAddLaptopFromSelect(e.target.value)}
                  className="h-9 w-36 cursor-pointer appearance-none rounded-full border border-dashed border-line-strong bg-surface pr-9 pl-4 text-xs font-semibold text-ink-muted hover:border-accent hover:text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">افزودن مدل</option>
                  {unselectedLaptops.map((laptop) => (
                    <option key={laptop.id} value={laptop.id}>
                      {laptop.brand} — {laptop.titleFa}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </Card>

        {/* Empty / < 1 State */}
        {compareLaptops.length === 0 ? (
          <Card className="p-10 text-center space-y-5">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-subtle text-accent-ink">
              <ArrowLeftRight className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-ink">
              هنوز لپ‌تاپی برای مقایسه انتخاب نشده است
            </h2>
            <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
              از لیست بالا دو یا چند مدل را انتخاب کنید یا در صفحه لپ‌تاپ‌ها روی دکمه «مقایسه» بزنید.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/laptops">
                <Button>
                  <LaptopIcon className="w-4 h-4" />
                  <span>مشاهده لیست لپ‌تاپ‌ها</span>
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => {
                  addToCompare(LAPTOPS[0].id);
                  addToCompare(LAPTOPS[2].id);
                }}
              >
                مقایسه نمونه (مک‌بوک پرو M4 در برابر ایسوس G16)
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {compareLaptops.length === 1 && (
              <div className="rounded-2xl bg-surface-muted border border-line px-4 py-3 text-sm text-ink-muted">
                برای مقایسه کامل‌تر، حداقل یک لپ‌تاپ دیگر از کادر بالا اضافه کنید.
              </div>
            )}

            {/* Side-by-Side Comparison Table */}
            <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-soft">
              <table className="w-full min-w-[680px] text-right border-collapse">
                <thead>
                  <tr className="border-b border-line align-top">
                    <th
                      scope="col"
                      className="w-44 sm:w-52 p-5 text-sm font-bold text-ink-muted bg-surface-muted/50"
                    >
                      مشخصات فنی
                    </th>
                    {compareLaptops.map((laptop) => {
                      const saved = hasLaptop(laptop.id);
                      return (
                        <th
                          key={laptop.id}
                          scope="col"
                          className="p-5 font-normal align-top min-w-[220px] border-r border-line"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/laptops/${laptop.slug}`}
                                className="block flex-1 aspect-[4/3] rounded-xl overflow-hidden bg-surface-muted border border-line"
                              >
                                <ProductImage
                                  src={laptop.images[0] ?? ''}
                                  alt={laptop.titleFa}
                                  className="w-full h-full"
                                />
                              </Link>
                              <button
                                type="button"
                                onClick={() => removeFromCompare(laptop.id)}
                                aria-label={`حذف ${laptop.titleFa} از مقایسه`}
                                className="h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-danger hover:bg-surface-muted transition-colors cursor-pointer"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            <div>
                              <p className="text-xs text-ink-muted font-medium">
                                {laptop.brand} · {USE_CASE_LABELS[laptop.useCase]}
                              </p>
                              {/* w-0 + min-w-full: the title never widens the column, so long names truncate to one line */}
                              <Link
                                to={`/laptops/${laptop.slug}`}
                                title={laptop.titleFa}
                                className="mt-1 block w-0 min-w-full truncate text-sm sm:text-base font-bold text-ink hover:text-accent-ink transition-colors"
                              >
                                {laptop.titleFa}
                              </Link>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <Button
                                size="sm"
                                fullWidth
                                onClick={() => openInquiry({ kind: 'laptop', laptop })}
                              >
                                استعلام قیمت
                              </Button>
                              <Button
                                size="sm"
                                variant={saved ? 'secondary' : 'outline'}
                                onClick={() => addLaptop(laptop)}
                                aria-label={`افزودن ${laptop.titleFa} به لیست استعلام`}
                                title={saved ? 'در لیست استعلام قرار دارد' : 'افزودن به لیست استعلام'}
                                className="px-2.5"
                              >
                                {saved ? (
                                  <Check className="w-4 h-4 text-success" />
                                ) : (
                                  <Bookmark className="w-4 h-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody className="divide-y divide-line">
                  {visibleRows.map((row) => {
                    const keys = compareLaptops.map((l) =>
                      row.getCompareKey ? row.getCompareKey(l) : row.getValue(l)
                    );
                    const hasDifference = compareLaptops.length > 1 && new Set(keys).size > 1;

                    return (
                      <tr
                        key={row.id}
                        className={
                          hasDifference
                            ? 'bg-accent-subtle/15 hover:bg-accent-subtle/25 transition-colors'
                            : 'hover:bg-surface-muted/40 transition-colors'
                        }
                      >
                        <th
                          scope="row"
                          className="p-4 sm:px-5 text-xs sm:text-sm font-semibold text-ink-muted bg-surface-muted/50 align-top"
                        >
                          <span>{row.labelFa}</span>
                        </th>
                        {compareLaptops.map((laptop) => (
                          <td
                            key={`${row.id}-${laptop.id}`}
                            className="p-4 sm:px-5 text-xs sm:text-sm font-medium text-ink border-r border-line tabular-nums leading-relaxed align-top"
                          >
                            {row.getValue(laptop)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}

                  {/* Highlights row */}
                  <tr className="hover:bg-surface-muted/40 transition-colors">
                    <th
                      scope="row"
                      className="p-4 sm:px-5 text-xs sm:text-sm font-semibold text-ink-muted bg-surface-muted/50 align-top"
                    >
                      نقاط قوت کلیدی
                    </th>
                    {compareLaptops.map((laptop) => (
                      <td
                        key={`highlights-${laptop.id}`}
                        className="p-4 sm:px-5 text-xs text-ink border-r border-line align-top"
                      >
                        <ul className="space-y-2">
                          {laptop.highlights.map((hl) => (
                            <li key={hl} className="flex items-start gap-1.5 leading-relaxed">
                              <CheckCircle2 className="w-3.5 h-3.5 text-accent-ink shrink-0 mt-0.5" />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
