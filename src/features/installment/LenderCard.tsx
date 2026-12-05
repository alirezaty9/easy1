import { CalendarClock, ExternalLink, ShieldCheck, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Lender } from '@/src/data/installment';

const LENDER_FACTS: Array<{ key: 'term' | 'guarantee' | 'creditType'; label: string; icon: LucideIcon }> = [
  { key: 'term', label: 'بازه تسویه', icon: CalendarClock },
  { key: 'guarantee', label: 'ضمانت', icon: ShieldCheck },
  { key: 'creditType', label: 'نوع اعتبار', icon: Wallet },
];

function LenderLogo({ lender }: { lender: Lender }) {
  return (
    <div className="flex h-14 w-32 shrink-0 items-center justify-center rounded-xl border border-line bg-white px-3">
      {lender.logo ? (
        <img src={lender.logo} alt={`لوگوی ${lender.name}`} className="max-h-7 w-full object-contain" />
      ) : (
        <span className="text-lg font-extrabold tracking-tight text-zinc-900">{lender.name}</span>
      )}
    </div>
  );
}

export function LenderCard({ lender }: { lender: Lender }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-colors hover:border-accent/50">
      <div className="flex items-center justify-between gap-4 p-6">
        <div>
          <h3 className="text-lg font-bold text-ink">{lender.name}</h3>
          <p className="mt-0.5 text-xs text-ink-muted">تأمین‌کننده: {lender.provider}</p>
        </div>
        <LenderLogo lender={lender} />
      </div>

      <div className="mx-6 rounded-2xl bg-accent-subtle px-5 py-4">
        <p className="text-xs font-medium text-accent-ink">سقف وام</p>
        <p className="mt-1 text-2xl font-extrabold text-accent-ink">{lender.maxLoan}</p>
      </div>

      <dl className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-3">
        {LENDER_FACTS.map(({ key, label, icon: Icon }) => (
          <div key={key} className="flex items-start gap-2.5 sm:flex-col sm:gap-1.5">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
            <div>
              <dt className="text-xs text-ink-muted">{label}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-ink">{lender[key]}</dd>
            </div>
          </div>
        ))}
      </dl>

      <a
        href={lender.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-auto flex min-h-12 items-center justify-center gap-2 border-t border-line text-sm font-semibold text-accent-ink transition-colors hover:bg-accent hover:text-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      >
        <span>درخواست وام</span>
        <ExternalLink className="h-4 w-4" />
      </a>
    </article>
  );
}
