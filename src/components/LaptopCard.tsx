import { Link } from 'react-router-dom';
import { ArrowLeftRight, Bookmark, Check } from 'lucide-react';
import { useCompareList } from '@/src/hooks/useCompareList';
import { useInquiryList } from '@/src/hooks/useInquiryList';
import type { Laptop } from '@/src/types';
import { USE_CASE_LABELS, formatStorageCapacity, toPersianDigits } from '@/src/utils/format';
import { Button } from './Button';
import { Card } from './Card';
import { useInquiryModal } from './InquiryModal';
import { ProductImage } from './ProductImage';

interface LaptopCardProps {
  laptop: Laptop;
}

export function LaptopCard({ laptop }: LaptopCardProps) {
  const { openInquiry } = useInquiryModal();
  const { addLaptop, hasLaptop } = useInquiryList();
  const { toggleCompare, isInCompare } = useCompareList();
  const saved = hasLaptop(laptop.id);
  const compared = isInCompare(laptop.id);

  return (
    <Card hoverable padding="none" className="flex flex-col overflow-hidden group">
      <Link
        to={`/laptops/${laptop.slug}`}
        className="block relative aspect-[4/3] bg-surface-muted overflow-hidden"
      >
        <ProductImage
          src={laptop.images[0] ?? ''}
          alt={laptop.titleFa}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="font-semibold text-ink">{laptop.brand}</span>
          <span aria-hidden="true">·</span>
          <span>{USE_CASE_LABELS[laptop.useCase]}</span>
        </div>

        <Link
          to={`/laptops/${laptop.slug}`}
          className="mt-2 text-base font-bold text-ink hover:text-accent-ink transition-colors line-clamp-1"
        >
          {laptop.titleFa}
        </Link>

        <p className="mt-1.5 text-xs text-ink-muted line-clamp-2 leading-relaxed tabular-nums">
          {laptop.cpu} · رم {toPersianDigits(laptop.ramGb)} گیگ ·{' '}
          {formatStorageCapacity(laptop.storageGb)} · {toPersianDigits(laptop.screenSizeInch)} اینچ
        </p>

        <div className="mt-auto pt-5 flex items-center gap-2">
          <Button
            size="sm"
            fullWidth
            onClick={() => openInquiry({ kind: 'laptop', laptop })}
          >
            استعلام قیمت
          </Button>
          <Button
            size="sm"
            variant={compared ? 'secondary' : 'outline'}
            onClick={() => toggleCompare(laptop.id)}
            aria-label={
              compared ? `حذف ${laptop.titleFa} از مقایسه` : `افزودن ${laptop.titleFa} به مقایسه`
            }
            aria-pressed={compared}
            title={compared ? 'حذف از مقایسه' : 'مقایسه مشخصات'}
            className="px-2.5"
          >
            <ArrowLeftRight className={`w-4 h-4 ${compared ? 'text-accent-ink' : ''}`} />
          </Button>
          <Button
            size="sm"
            variant={saved ? 'secondary' : 'outline'}
            onClick={() => addLaptop(laptop)}
            aria-label={
              saved ? 'اضافه‌شده به لیست استعلام' : `افزودن ${laptop.titleFa} به لیست استعلام`
            }
            title={saved ? 'در لیست استعلام قرار دارد' : 'افزودن به لیست استعلام'}
            className="px-2.5"
          >
            {saved ? <Check className="w-4 h-4 text-success" /> : <Bookmark className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </Card>
  );
}
