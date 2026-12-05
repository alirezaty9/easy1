import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Cpu, Home, Laptop } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { toPersianDigits } from '@/src/utils/format';

export function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>صفحه یافت نشد (۴۰۴) | easy1</title>
      </Helmet>

      <div className="mx-auto max-w-2xl px-4 py-24 text-center space-y-6">
        <p className="text-5xl font-extrabold text-accent-ink tabular-nums">
          {toPersianDigits(404)}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-ink">صفحه مورد نظر پیدا نشد</h1>
        <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
          آدرسی که وارد کرده‌اید وجود ندارد یا جابه‌جا شده است. می‌توانید به صفحه اصلی، بخش لپ‌تاپ‌ها
          یا اسمبل آنلاین سیستم بروید.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/">
            <Button variant="outline">
              <Home className="w-4 h-4" />
              <span>صفحه اصلی</span>
            </Button>
          </Link>
          <Link to="/laptops">
            <Button variant="outline">
              <Laptop className="w-4 h-4" />
              <span>لپ‌تاپ‌ها</span>
            </Button>
          </Link>
          <Link to="/build">
            <Button>
              <Cpu className="w-4 h-4" />
              <span>اسمبل آنلاین کیس</span>
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}
