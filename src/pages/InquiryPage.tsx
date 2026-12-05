import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Cpu, Laptop as LaptopIcon, Send, Trash2 } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { useInquiryModal } from '@/src/components/InquiryModal';
import { ProductImage } from '@/src/components/ProductImage';
import { STUDIO_IMAGES } from '@/src/data/laptops';
import { useInquiryList } from '@/src/hooks/useInquiryList';
import { formatBuildSummaryLines, formatStorageCapacity, toPersianDigits } from '@/src/utils/format';

export function InquiryPage() {
  const { items, removeItem, clearList } = useInquiryList();
  const { openInquiry } = useInquiryModal();

  return (
    <>
      <Helmet>
        <title>لیست استعلام قیمت | فروشگاه easy1</title>
        <meta
          name="description"
          content="لیست لپ‌تاپ‌ها و سیستم‌های اسمبل‌شده انتخابی شما در easy1 برای ارسال یکجای درخواست استعلام قیمت."
        />
      </Helmet>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-line">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">لیست استعلام قیمت</h1>
            <p className="mt-1.5 text-sm text-ink-muted tabular-nums">
              {items.length > 0
                ? `${toPersianDigits(items.length)} مورد برای استعلام قیمت یکجا ذخیره شده است.`
                : 'لیست استعلام شما در حال حاضر خالی است.'}
            </p>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={clearList}>
                <Trash2 className="w-4 h-4" />
                <span>پاک کردن همه</span>
              </Button>
              <Button size="md" onClick={() => openInquiry({ kind: 'list', items })}>
                <Send className="w-4 h-4" />
                <span>ارسال درخواست استعلام برای همه</span>
              </Button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <Card className="mt-10 p-10 text-center space-y-5">
            <h2 className="text-lg font-bold text-ink">هنوز محصولی به لیست اضافه نکرده‌اید</h2>
            <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
              می‌توانید چند لپ‌تاپ یا سیستم اسمبل‌شده را به این لیست اضافه کنید و سپس قیمت همه آن‌ها
              را با یک درخواست از کارشناسان easy1 استعلام بگیرید.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/laptops">
                <Button variant="outline">
                  <LaptopIcon className="w-4 h-4" />
                  <span>مشاهده لپ‌تاپ‌ها</span>
                </Button>
              </Link>
              <Link to="/build">
                <Button>
                  <Cpu className="w-4 h-4" />
                  <span>اسمبل آنلاین کیس</span>
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="mt-8 space-y-4">
            {items.map((item) => {
              if (item.kind === 'laptop') {
                const l = item.laptop;
                return (
                  <Card key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <Link
                      to={`/laptops/${l.slug}`}
                      className="w-full sm:w-36 aspect-[4/3] rounded-xl overflow-hidden bg-surface-muted shrink-0"
                    >
                      <ProductImage src={l.images[0] ?? ''} alt={l.titleFa} className="w-full h-full" />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-ink-muted">
                        لپ‌تاپ · {l.brand} · {l.modelName}
                      </p>
                      <Link
                        to={`/laptops/${l.slug}`}
                        className="mt-1 block text-base font-bold text-ink hover:text-accent-ink transition-colors"
                      >
                        {l.titleFa}
                      </Link>
                      <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                        {l.cpu} · رم {toPersianDigits(l.ramGb)} گیگ ·{' '}
                        {formatStorageCapacity(l.storageGb)} · {l.gpu}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openInquiry({ kind: 'laptop', laptop: l })}
                      >
                        استعلام تکی
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => removeItem(item.id)}
                        aria-label={`حذف ${l.titleFa} از لیست`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                );
              }

              const partLines = formatBuildSummaryLines(item.build);
              return (
                <Card key={item.id} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-20 aspect-[4/3] rounded-xl overflow-hidden bg-surface-muted shrink-0 border border-line">
                        <ProductImage
                          src={STUDIO_IMAGES.pcChassis}
                          alt={item.titleFa}
                          className="w-full h-full"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-ink-muted tabular-nums">
                          سیستم اسمبل‌شده · توان تخمینی {toPersianDigits(item.estimatedWattageW)} وات
                        </p>
                        <h2 className="mt-1 text-base font-bold text-ink">{item.titleFa}</h2>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openInquiry({
                            kind: 'pc-build',
                            build: item.build,
                            estimatedWattageW: item.estimatedWattageW,
                            titleFa: item.titleFa,
                          })
                        }
                      >
                        استعلام تکی
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => removeItem(item.id)}
                        aria-label={`حذف ${item.titleFa} از لیست`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-line text-xs text-ink-muted">
                    {partLines.map((line) => (
                      <p key={line} className="truncate">
                        {line}
                      </p>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
