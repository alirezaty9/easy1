import { Link } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';
import { STORE_INFO } from '@/src/data/storeInfo';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="relative isolate overflow-hidden bg-accent text-on-accent">
        <div aria-hidden="true" className="page-hero-dots absolute inset-0 -z-10" />
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-2xl font-extrabold sm:text-3xl">نمی‌دانید کدام را بخرید؟ زنگ بزنید.</p>
            <p className="mt-2 text-sm text-on-accent/80 sm:text-base">
              کارشناس‌های easy1 همه‌روزه از 10 صبح تا 8 شب، قبل و بعد از خرید جواب می‌دهند.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {[
              { href: STORE_INFO.phoneHref, label: STORE_INFO.phoneDisplayFa },
              { href: STORE_INFO.mobileSupportHref, label: STORE_INFO.mobileSupportFa },
            ].map((phone) => (
              <a
                key={phone.href}
                href={phone.href}
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-surface px-5 py-3 text-base font-bold text-ink tabular-nums shadow-card transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-accent focus-visible:ring-offset-2 focus-visible:ring-offset-accent"
              >
                <PhoneCall className="h-5 w-5 text-accent-ink" />
                <span dir="ltr">{phone.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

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
                dir="ltr"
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
