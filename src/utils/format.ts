import type { LaptopUseCase, PCBuild, PcPartCategory } from '@/src/types';

const faNumberFormatter = new Intl.NumberFormat('fa-IR', {
  useGrouping: false,
});

const faGroupedFormatter = new Intl.NumberFormat('fa-IR', {
  useGrouping: true,
});

export function toPersianDigits(value: number | string, grouped = false): string {
  if (typeof value === 'number') {
    if (Number.isNaN(value)) {
      return '';
    }
    return grouped ? faGroupedFormatter.format(value) : faNumberFormatter.format(value);
  }
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return value.replace(/\d/g, (digit) => persianDigits[Number(digit)] ?? digit);
}

export function normalizeDigitsToEnglish(input: string): string {
  const persianZero = '۰'.charCodeAt(0);
  const arabicZero = '٠'.charCodeAt(0);
  return input
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - persianZero))
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - arabicZero))
    .replace(/[\s-]/g, '');
}

export function validateIranianMobile(input: string): boolean {
  const normalized = normalizeDigitsToEnglish(input.trim());
  return /^09\d{9}$/.test(normalized);
}

export function formatStorageCapacity(gb: number): string {
  if (gb >= 1000) {
    const tb = gb / 1000;
    const tbDisplay = Number.isInteger(tb) ? toPersianDigits(tb) : toPersianDigits(tb.toFixed(1));
    return `${tbDisplay} ترابایت`;
  }
  return `${toPersianDigits(gb)} گیگابایت`;
}

export const USE_CASE_LABELS: Record<LaptopUseCase, string> = {
  gaming: 'گیمینگ و رندرینگ',
  office: 'اداری و تجاری',
  student: 'دانشجویی و روزمره',
  design: 'طراحی و مهندسی',
};

export const PC_CATEGORY_META: Array<{
  key: PcPartCategory;
  stepNumber: number;
  titleFa: string;
  shortTitleFa: string;
  descriptionFa: string;
  multiSelect?: boolean;
}> = [
  {
    key: 'cpu',
    stepNumber: 1,
    titleFa: 'پردازنده (CPU)',
    shortTitleFa: 'پردازنده',
    descriptionFa: 'نقطه شروع اسمبل: مغز متفکر سیستم که سوکت مادربرد و خنک‌کننده سازگار را مشخص می‌کند.',
  },
  {
    key: 'motherboard',
    stepNumber: 2,
    titleFa: 'مادربرد (Motherboard)',
    shortTitleFa: 'مادربرد',
    descriptionFa: 'ستون فقرات سیستم: هماهنگ با سوکت پردازنده، نسل رم و تعداد درایوها را تعیین می‌کند.',
  },
  {
    key: 'ram',
    stepNumber: 3,
    titleFa: 'حافظه رم (RAM)',
    shortTitleFa: 'حافظه رم',
    descriptionFa: 'حافظه اصلی سیستم: نسل DDR و تعداد ماژول‌ها دقیقاً بر اساس مادربرد کنترل می‌شود.',
  },
  {
    key: 'storage',
    stepNumber: 4,
    titleFa: 'حافظه ذخیره‌سازی (SSD / HDD)',
    shortTitleFa: 'ذخیره‌سازی',
    descriptionFa: 'محل نصب سیستم‌عامل و پروژه‌ها: می‌توانید یک یا چند درایو پرسرعت NVMe یا HDD اضافه کنید.',
    multiSelect: true,
  },
  {
    key: 'gpu',
    stepNumber: 5,
    titleFa: 'کارت گرافیک (GPU)',
    shortTitleFa: 'کارت گرافیک',
    descriptionFa: 'قلب پردازش تصویر، بازی و رندرینگ سه‌بعدی: ابعاد و توان مصرفی آن در مراحل بعد لحاظ می‌شود.',
  },
  {
    key: 'cooler',
    stepNumber: 6,
    titleFa: 'خنک‌کننده پردازنده (Cooler)',
    shortTitleFa: 'خنک‌کننده',
    descriptionFa: 'تنظیم دمای پردازنده با خنک‌کننده بادی یا مایع؛ پایه نصب آن با سوکت CPU بررسی می‌شود.',
  },
  {
    key: 'case',
    stepNumber: 7,
    titleFa: 'کیس (PC Case)',
    shortTitleFa: 'کیس',
    descriptionFa: 'انتخاب بدنه مناسب برای جاگیری دقیق فرم‌فکتور مادربرد، طول کارت گرافیک و ارتفاع خنک‌کننده.',
  },
  {
    key: 'psu',
    stepNumber: 8,
    titleFa: 'منبع تغذیه (Power Supply)',
    shortTitleFa: 'پاور',
    descriptionFa: 'گام نهایی سخت‌افزار: تأمین توان پایدار بر اساس مجموع مصرف واقعی قطعات با حاشیه اطمینان.',
  },
];

export function formatBuildSummaryLines(build: PCBuild): string[] {
  const lines: string[] = [];
  if (build.cpu) lines.push(`پردازنده: ${build.cpu.name}`);
  if (build.motherboard) lines.push(`مادربرد: ${build.motherboard.name}`);
  if (build.ram) lines.push(`رم: ${build.ram.name}`);
  if (build.gpu) lines.push(`کارت گرافیک: ${build.gpu.name}`);
  if (build.storage.length > 0) {
    lines.push(`ذخیره‌سازی: ${build.storage.map((s) => s.name).join(' + ')}`);
  }
  if (build.psu) lines.push(`پاور: ${build.psu.name}`);
  if (build.case) lines.push(`کیس: ${build.case.name}`);
  if (build.cooler) lines.push(`خنک‌کننده: ${build.cooler.name}`);
  return lines;
}
