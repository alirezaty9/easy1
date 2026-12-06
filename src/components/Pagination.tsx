import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '@/src/utils/format';

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const BUTTON_BASE =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm font-semibold tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';
const BUTTON_IDLE = 'border border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink';
const BUTTON_CURRENT = 'border border-transparent bg-accent text-on-accent';

/** Previous / page numbers / next. Pages are 1-based; renders nothing when everything fits on one page. */
export function Pagination({ page, pageCount, onPageChange, className = '' }: PaginationProps) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, idx) => idx + 1);

  return (
    <nav aria-label="صفحه‌بندی" className={`flex items-center justify-center gap-2 ${className}`}>
      {/* RTL: "previous" points right, "next" points left */}
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="صفحه قبل"
        className={`${BUTTON_BASE} ${BUTTON_IDLE}`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`${BUTTON_BASE} ${p === page ? BUTTON_CURRENT : BUTTON_IDLE}`}
        >
          {formatNumber(p)}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === pageCount}
        aria-label="صفحه بعد"
        className={`${BUTTON_BASE} ${BUTTON_IDLE}`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
    </nav>
  );
}
