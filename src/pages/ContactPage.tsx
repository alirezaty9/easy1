import { useState, type FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { CheckCircle2, Clock, MapPin, MessageCircle, PhoneCall, Send } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { STORE_INFO } from '@/src/data/storeInfo';
import { validateIranianMobile } from '@/src/utils/format';

export function ContactPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError('لطفاً نام خود را وارد کنید.');
      return;
    }
    if (!validateIranianMobile(phone)) {
      setError('شماره موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <>
      <Helmet>
        <title>تماس با ما | فروشگاه تخصصی easy1</title>
        <meta
          name="description"
          content="نشانی، شماره تماس، ساعات کاری و ارتباط مستقیم در واتساپ با فروشگاه تخصصی لپ‌تاپ و اسمبل سیستم easy1."
        />
      </Helmet>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-12">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent-ink">تماس با easy1</p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-ink">
            آماده مشاوره تخصصی برای خرید شما هستیم
          </h1>
          <p className="mt-3 text-base text-ink-muted leading-relaxed">
            برای استعلام قیمت، مشاوره انتخاب لپ‌تاپ یا بررسی قطعات سیستم می‌توانید تلفنی، از طریق
            واتساپ یا با تکمیل فرم زیر با ما در ارتباط باشید.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <Card className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-accent-ink shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-ink">نشانی فروشگاه و مرکز اسمبل</h2>
                  <p className="mt-1 text-sm text-ink-muted leading-relaxed">
                    {STORE_INFO.addressFa}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <PhoneCall className="w-5 h-5 text-accent-ink shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-ink">تلفن تماس مستقیم</h2>
                  <a
                    href={STORE_INFO.phoneHref}
                    className="mt-1 inline-block text-sm font-semibold text-ink tabular-nums hover:text-accent-ink"
                  >
                    {STORE_INFO.phoneDisplayFa}
                  </a>
                  <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                    خط ویژه واتساپ: {STORE_INFO.mobileSupportFa}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-accent-ink shrink-0 mt-0.5" />
                <div className="w-full">
                  <h2 className="text-sm font-bold text-ink mb-2">ساعات کاری</h2>
                  <div className="space-y-1.5 text-sm">
                    {STORE_INFO.workingHoursFa.map((row) => (
                      <div key={row.days} className="flex items-center justify-between gap-4">
                        <span className="text-ink-muted">{row.days}</span>
                        <span className="text-ink font-medium tabular-nums">{row.hours}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-xl bg-accent text-on-accent text-sm font-medium hover:bg-accent-hover transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>گفتگو در واتساپ</span>
                </a>
                <a
                  href={STORE_INFO.phoneHref}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-xl border border-line bg-surface text-ink text-sm font-medium hover:bg-surface-muted transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>تماس تلفنی</span>
                </a>
              </div>
            </Card>

            {/* Clean Architectural Map Placeholder */}
            <Card padding="none" className="overflow-hidden">
              <div className="relative h-56 bg-surface-muted flex items-center justify-center p-6">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 220"
                  className="absolute inset-0 w-full h-full text-line stroke-current"
                >
                  <line x1="0" y1="55" x2="400" y2="55" strokeWidth="1" />
                  <line x1="0" y1="115" x2="400" y2="115" strokeWidth="1.5" />
                  <line x1="0" y1="170" x2="400" y2="170" strokeWidth="1" />
                  <line x1="85" y1="0" x2="85" y2="220" strokeWidth="1" />
                  <line x1="200" y1="0" x2="200" y2="220" strokeWidth="2" />
                  <line x1="315" y1="0" x2="315" y2="220" strokeWidth="1" />
                </svg>
                <div className="relative z-10 flex flex-col items-center text-center bg-surface border border-line rounded-2xl px-5 py-4 shadow-soft">
                  <div className="h-9 w-9 rounded-full bg-accent text-on-accent flex items-center justify-center mb-2">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <p className="text-sm font-bold text-ink">فروشگاه easy1</p>
                  <p className="text-xs text-ink-muted mt-0.5">تهران · ولیعصر بالاتر از میرداماد</p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="lg:col-span-7">
            <h2 className="text-lg font-bold text-ink mb-1">ارسال پیام یا درخواست مشاوره</h2>
            <p className="text-sm text-ink-muted mb-6">
              شماره تماس و سوال خود را بنویسید تا کارشناسان ما با شما تماس بگیرند.
            </p>

            {submitted ? (
              <div className="rounded-2xl bg-success-subtle p-6 text-success flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-base">
                    درخواست شما ثبت شد، به‌زودی با شما تماس می‌گیریم
                  </p>
                  <p className="mt-1 text-sm opacity-90">
                    متخصصان ما پیام شما را بررسی کرده و در اولین فرصت تماس می‌گیرند.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-ink mb-1.5">
                      نام و نام خانوادگی
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="نام شما"
                      className="w-full h-11 px-3.5 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-medium text-ink mb-1.5">
                      شماره موبایل
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09123456789"
                      className="w-full h-11 px-3.5 rounded-xl bg-surface border border-line text-sm text-ink text-left tabular-nums focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-sm font-medium text-ink mb-1.5">
                    پیام یا مشخصات مورد نیاز
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="کاربری، نرم‌افزارهای مورد استفاده یا مدل مدنظرتان را بنویسید..."
                    className="w-full p-3.5 rounded-xl bg-surface border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-danger">
                    {error}
                  </p>
                )}

                <Button type="submit" size="md">
                  <Send className="w-4 h-4" />
                  <span>ارسال پیام</span>
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
