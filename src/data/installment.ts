import azkiLogo from '@/src/assets/lenders/azki.svg';
import digipayLogo from '@/src/assets/lenders/digipay.svg';
import type { FaqItem } from '@/src/types';

/** Content mirrors https://easy1.ir/installment/ */

export const INSTALLMENT_SUPPORT = {
  phoneDisplay: '0933-870-6757',
  phoneHref: 'tel:+989338706757',
};

export interface InstallmentStep {
  title: string;
  description: string;
}

export const QUICK_STEPS: InstallmentStep[] = [
  {
    title: 'مشاوره خرید',
    description: 'قبل از انتخاب، با کارشناسان صحبت کنید و نیاز، بودجه و کاربری خود را بگویید.',
  },
  {
    title: 'انتخاب محصول',
    description: 'کالای مورد نظر را انتخاب کنید و مشخصات و قیمت آن را با پیشنهاد مشاور مقایسه کنید.',
  },
  {
    title: 'ثبت فاکتور',
    description: 'پس از نهایی شدن انتخاب، پیش‌فاکتور با مشخصات کامل کالا و مبلغ صادر و ثبت می‌شود.',
  },
  {
    title: 'خرید اقساطی',
    description: 'خرید متناسب با شرایط شما به صورت اقساط تنظیم می‌شود.',
  },
];

export interface Lender {
  id: string;
  name: string;
  provider: string;
  maxLoan: string;
  term: string;
  guarantee: string;
  creditType: string;
  url: string;
  /** Official logo; brands without one fall back to a lettered tile. */
  logo?: string;
}

export const LENDERS: Lender[] = [
  {
    id: 'digipay',
    name: 'دیجی‌پی',
    provider: 'دیجی‌پی',
    maxLoan: '100 میلیون تومان',
    term: '12 ماهه',
    guarantee: 'چک صیادی',
    creditType: 'خرید اقساطی / وام',
    url: 'https://www.mydigipay.com/',
    logo: digipayLogo,
  },
  {
    id: 'gsmpay',
    name: 'GSMPay',
    provider: 'جی اس ام پی',
    maxLoan: '100 میلیون تومان',
    term: '12 تا 24 ماهه',
    guarantee: 'چک / سفته الکترونیک',
    creditType: 'وام کالای دیجیتال',
    url: 'https://gsmpay.ir/',
  },
  {
    id: 'azki',
    name: 'ازکی',
    provider: 'ازکی‌وام',
    maxLoan: '100 میلیون تومان',
    term: '12 تا 18 ماهه',
    guarantee: 'چک صیادی',
    creditType: 'اعتبار خرید کالا',
    url: 'https://azkivam.com/',
    logo: azkiLogo,
  },
  {
    id: 'jetvam',
    name: 'جت‌وام',
    provider: 'جت‌وام',
    maxLoan: '150 میلیون تومان',
    term: '12 تا 36 ماهه',
    guarantee: 'چک / بدون ضامن',
    creditType: 'تسهیلات فوری کالا',
    url: 'https://jetvam.ir/',
  },
];

export const LENDERS_SECTION_ID = 'lenders';
export const FAQ_SECTION_ID = 'faq';

export interface PurchaseStep extends InstallmentStep {
  /** A route ("/laptops") or an in-page anchor ("#faq"). */
  link?: { to: string; label: string };
}

export const PURCHASE_STEPS: PurchaseStep[] = [
  {
    title: 'ثبت‌نام و دریافت اعتبار',
    description:
      'در یکی از پلتفرم‌های طرف قرارداد (دیجی‌شهر، اسنپ‌پی، دیجی‌پی یا الو قسطی) ثبت‌نام کنید و اعتبار بگیرید.',
    link: { to: `#${LENDERS_SECTION_ID}`, label: 'مشاهده اعتباردهنده‌های طرف قرارداد ایزی‌وان' },
  },
  {
    title: 'ورود به حساب کاربری ایزی‌وان',
    description:
      'وارد سایت شوید و شماره تماسی را وارد کنید که با آن در پلتفرم اعتباری ثبت‌نام کرده‌اید.',
  },
  {
    title: 'انتخاب کالا و تکمیل سبد',
    description: 'کالاهای مورد نظر را به سبد خرید اضافه کنید و به مرحله پرداخت بروید.',
    link: { to: '/laptops', label: 'مشاهده لیست محصولات' },
  },
  {
    title: 'پرداخت اقساطی و نهایی‌سازی سفارش',
    description:
      'در درگاه پرداخت، گزینه پلتفرم اعتباری خود را انتخاب کنید و خرید را بدون پیش‌پرداخت ثبت کنید.',
    link: { to: `#${FAQ_SECTION_ID}`, label: 'راهنمای نهایی‌سازی خرید' },
  },
];

export const INSTALLMENT_FAQS: FaqItem[] = [
  {
    id: 'how-to-buy',
    question: 'چطور می‌تونم از ایزی‌وان کامپیوتر قسطی بخرم؟',
    answer:
      'محصول را به سبد اضافه کنید و در مرحله پرداخت، درگاهی مثل دیجی‌پی یا اسنپ‌پی را انتخاب کنید؛ ثبت‌نام و اعتبارسنجی در اپلیکیشن همان پلتفرم انجام می‌شود. همچنین می‌توانید از سایت‌های همکار (دیجی‌شهر، الو قسطی) وام بگیرید و با آن از ایزی‌وان خرید کنید.',
  },
  {
    id: 'assembled-pc',
    question: 'خرید اقساطی کیس اسمبل شده چجوریه؟',
    answer:
      'قطعات یا کیس آماده را انتخاب کنید و با اعتبار اقساطی یکی از طرف‌های قرارداد، سفارش را کاملاً به صورت اقساطی ثبت کنید.',
  },
  {
    id: 'guarantor',
    question: 'برای خرید قسطی کامپیوتر، نیاز به ضامن دارم؟',
    answer:
      'بسته به پلتفرم فرق دارد. بعضی طرح‌ها ضامن نمی‌خواهند و فقط با چک صیادی یا اعتبار امتیازی انجام می‌شوند.',
  },
  {
    id: 'loan-cap',
    question: 'سقف وام خرید اقساطی چقدره؟',
    answer:
      'سقف وام بسته به پلتفرم متفاوت است و از 100 تا 400 میلیون تومان با بازپرداخت 12 تا 60 ماهه است.',
  },
  {
    id: 'gaming',
    question: 'آیا می‌تونم سیستم گیمینگ قسطی بخرم؟',
    answer:
      'بله. سیستم‌های گیمینگ، اداری و قطعات سخت‌افزاری فروشگاه از طریق پلتفرم‌های طرف قرارداد قابل خرید اقساطی هستند.',
  },
  {
    id: 'loan-rejected',
    question: 'در صورت تأیید نشدن وام، ایزی‌وان مسئولیتی داره؟',
    answer:
      'اعتبارسنجی مستقیماً توسط ارائه‌دهندگان اعتبار انجام می‌شود و ایزی‌وان در رد یا قبول اعتبار نقشی ندارد.',
  },
  {
    id: 'own-cheque',
    question: 'آیا ایزی‌وان خودش چک مشتری را برای خرید قسطی قبول می‌کند؟',
    answer:
      'فعلاً خیر. فروش اقساطی از طریق پلتفرم‌های همکار (دیجی‌شهر، الو قسطی، دیجی‌پی و اسنپ‌پی) انجام می‌شود.',
  },
];
