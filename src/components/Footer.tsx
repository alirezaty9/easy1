import { Link } from 'react-router-dom';
import { STORE_INFO } from '@/src/data/storeInfo';

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <Link to="/" className="text-xl font-extrabold text-ink inline-block">
              easy1
            </Link>
            <p className="text-sm text-ink-muted leading-relaxed">
              {STORE_INFO.taglineFa}. ارائه مشاوره صادقانه، سخت‌افزار اصل و اسمبل مهندسی با تست کامل.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink mb-3">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/laptops" className="hover:text-ink transition-colors">
                  لپ‌تاپ‌ها
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-ink transition-colors">
                  مقایسه لپ‌تاپ‌ها
                </Link>
              </li>
              <li>
                <Link to="/build" className="hover:text-ink transition-colors">
                  اسمبل آنلاین کیس
                </Link>
              </li>
              <li>
                <Link to="/inquiry" className="hover:text-ink transition-colors">
                  لیست استعلام قیمت
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-ink transition-colors">
                  درباره easy1
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink mb-3">ساعات پاسخگویی</h3>
            <ul className="space-y-2 text-sm text-ink-muted">
              {STORE_INFO.workingHoursFa.map((item) => (
                <li key={item.days} className="flex flex-col">
                  <span className="text-ink font-medium">{item.days}</span>
                  <span className="tabular-nums">{item.hours}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 text-sm text-ink-muted">
            <h3 className="text-sm font-bold text-ink mb-3">ارتباط مستقیم</h3>
            <p className="leading-relaxed">{STORE_INFO.addressFa}</p>
            <p>
              تلفن:{' '}
              <a
                href={STORE_INFO.phoneHref}
                className="text-ink font-medium tabular-nums hover:text-accent-ink transition-colors"
              >
                {STORE_INFO.phoneDisplayFa}
              </a>
            </p>
            <p>
              ایمیل:{' '}
              <a
                href={`mailto:${STORE_INFO.email}`}
                className="text-ink font-medium hover:text-accent-ink transition-colors"
              >
                {STORE_INFO.email}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <p>تمامی حقوق مادی و معنوی برای فروشگاه تخصصی easy1 محفوظ است.</p>
          <p>استعلام لحظه‌ای قیمت · گارانتی اصالت کالا</p>
        </div>
      </div>
    </footer>
  );
}
