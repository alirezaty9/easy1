import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { CheckCircle2, MessageCircle, PhoneCall, Send } from 'lucide-react';
import { STORE_INFO } from '@/src/data/storeInfo';
import type { InquiryItem, Laptop, PCBuild } from '@/src/types';
import {
  formatBuildSummaryLines,
  formatStorageCapacity,
  normalizeDigitsToEnglish,
  toPersianDigits,
  validateIranianMobile,
} from '@/src/utils/format';
import { Button } from './Button';
import { Modal } from './Modal';

export type InquiryTarget =
  | { kind: 'laptop'; laptop: Laptop }
  | { kind: 'pc-build'; build: PCBuild; estimatedWattageW: number; titleFa?: string }
  | { kind: 'list'; items: InquiryItem[] };

interface InquiryModalContextValue {
  openInquiry: (target: InquiryTarget) => void;
  closeInquiry: () => void;
}

const InquiryModalContext = createContext<InquiryModalContextValue | null>(null);

function buildSummaryLines(target: InquiryTarget | null): string[] {
  if (!target) return [];
  if (target.kind === 'laptop') {
    const l = target.laptop;
    return [
      `${l.titleFa} (${l.modelName})`,
      `${l.cpu} · رم ${toPersianDigits(l.ramGb)} گیگابایت · ${formatStorageCapacity(l.storageGb)} · ${l.gpu}`,
    ];
  }
  if (target.kind === 'pc-build') {
    const lines = formatBuildSummaryLines(target.build);
    return [
      target.titleFa ?? 'سیستم اسمبل‌شده سفارشی easy1',
      ...lines,
      `مصرف تخمینی با حاشیه اطمینان: ${toPersianDigits(target.estimatedWattageW)} وات`,
    ];
  }
  const lines: string[] = [];
  target.items.forEach((item, index) => {
    const num = toPersianDigits(index + 1);
    if (item.kind === 'laptop') {
      lines.push(`${num}. لپ‌تاپ ${item.laptop.titleFa} (${item.laptop.modelName})`);
    } else {
      const partCount = formatBuildSummaryLines(item.build).length;
      lines.push(
        `${num}. ${item.titleFa} (${toPersianDigits(partCount)} قطعه · توان تخمینی ${toPersianDigits(item.estimatedWattageW)} وات)`
      );
      formatBuildSummaryLines(item.build).forEach((partLine) => {
        lines.push(`   - ${partLine}`);
      });
    }
  });
  return lines;
}

export function InquiryModalProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<InquiryTarget | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const openInquiry = useCallback((nextTarget: InquiryTarget) => {
    setTarget(nextTarget);
    setErrorMsg(null);
    setIsSubmitted(false);
  }, []);

  const closeInquiry = useCallback(() => {
    setTarget(null);
  }, []);

  useEffect(() => {
    if (!target) {
      setErrorMsg(null);
      setIsSubmitted(false);
    }
  }, [target]);

  const summaryLines = buildSummaryLines(target);

  const whatsappText = [
    'سلام وقت بخیر، درخواست استعلام قیمت از فروشگاه easy1 دارم:',
    ...summaryLines,
    name.trim() ? `نام: ${name.trim()}` : '',
    phone.trim() ? `شماره تماس: ${normalizeDigitsToEnglish(phone.trim())}` : '',
    note.trim() ? `توضیحات: ${note.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappHref = `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(
    whatsappText
  )}`;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!validateIranianMobile(phone)) {
      setErrorMsg('شماره موبایل معتبر نیست. فرمت صحیح مانند ۰۹۱۲۳۴۵۶۷۸۹ است.');
      return;
    }
    setErrorMsg(null);
    setIsSubmitted(true);
  };

  return (
    <InquiryModalContext.Provider value={{ openInquiry, closeInquiry }}>
      {children}
      <Modal
        isOpen={Boolean(target)}
        onClose={closeInquiry}
        title="استعلام قیمت و موجودی لحظه‌ای"
        subtitle="مشخصات تماس خود را وارد کنید تا همکاران فنی easy1 قیمت دقیق روز را به شما اعلام کنند."
        maxWidthClass="max-w-xl"
      >
        {isSubmitted ? (
          <div className="space-y-6 py-2">
            <div className="flex items-start gap-3 rounded-2xl bg-success-subtle p-4 text-success">
              <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-base">
                  درخواست شما ثبت شد، به‌زودی با شما تماس می‌گیریم
                </p>
                <p className="mt-1 text-sm opacity-90">
                  در ساعات کاری معمولاً ظرف کمتر از ۳۰ دقیقه قیمت نهایی و شرایط گارانتی اعلام می‌شود.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-muted p-4 space-y-1.5 border border-line">
              <p className="text-xs font-semibold text-ink-muted">خلاصه درخواست ثبت‌شده</p>
              <div className="text-sm text-ink space-y-1 max-h-40 overflow-y-auto">
                {summaryLines.map((line, idx) => (
                  <p key={idx} className="leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-xl bg-accent text-on-accent font-medium text-sm hover:bg-accent-hover transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>ارسال از طریق واتساپ</span>
              </a>
              <a
                href={STORE_INFO.phoneHref}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-xl bg-surface-muted text-ink font-medium text-sm hover:bg-line transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>تماس با ما ({STORE_INFO.phoneDisplayFa})</span>
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="rounded-2xl bg-surface-muted border border-line p-4 space-y-1.5">
              <p className="text-xs font-semibold text-ink-muted">مورد انتخاب‌شده برای استعلام</p>
              <div className="text-sm text-ink space-y-1 max-h-36 overflow-y-auto">
                {summaryLines.map((line, idx) => (
                  <p key={idx} className="leading-relaxed">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  نام و نام خانوادگی
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثلاً: علیرضا محمدی"
                  className="w-full h-11 px-3.5 rounded-xl bg-surface border border-line text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-phone"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  شماره موبایل
                </label>
                <input
                  id="inquiry-phone"
                  type="tel"
                  dir="ltr"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09123456789"
                  className="w-full h-11 px-3.5 rounded-xl bg-surface border border-line text-sm text-ink text-left tabular-nums placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-note"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                توضیحات تکمیلی (اختیاری)
              </label>
              <textarea
                id="inquiry-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="مثلاً: نیاز به ارتقای رم یا ارسال به شهرستان دارم..."
                className="w-full p-3.5 rounded-xl bg-surface border border-line text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent resize-none"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-sm font-medium text-danger">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-10 px-4 py-2 rounded-xl text-sm font-medium text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>ارسال مستقیم در واتساپ</span>
              </a>
              <Button type="submit" size="md">
                <Send className="w-4 h-4" />
                <span>ثبت درخواست استعلام</span>
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </InquiryModalContext.Provider>
  );
}

export function useInquiryModal(): InquiryModalContextValue {
  const ctx = useContext(InquiryModalContext);
  if (!ctx) {
    throw new Error('useInquiryModal must be used within InquiryModalProvider');
  }
  return ctx;
}
