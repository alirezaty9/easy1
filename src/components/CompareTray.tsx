import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Trash2, X } from 'lucide-react';
import { Button } from '@/src/components/Button';
import { MAX_COMPARE_ITEMS, useCompareList } from '@/src/hooks/useCompareList';
import { toPersianDigits } from '@/src/utils/format';

export function CompareTray() {
  const { compareLaptops, removeFromCompare, clearCompare } = useCompareList();
  const location = useLocation();

  const shouldShow =
    compareLaptops.length > 0 &&
    location.pathname !== '/compare' &&
    location.pathname !== '/build';

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-4 inset-x-0 z-30 px-4 pointer-events-none"
        >
          <div className="mx-auto max-w-4xl pointer-events-auto rounded-2xl border border-line bg-surface/95 backdrop-blur-md shadow-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-subtle text-accent-ink">
                <ArrowLeftRight className="w-4 h-4" />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto py-0.5">
                {compareLaptops.map((laptop) => (
                  <div
                    key={laptop.id}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-muted px-2.5 py-1.5 text-xs font-medium text-ink shrink-0"
                  >
                    <span className="max-w-[130px] truncate">{laptop.titleFa}</span>
                    <button
                      type="button"
                      onClick={() => removeFromCompare(laptop.id)}
                      aria-label={`حذف ${laptop.titleFa} از مقایسه`}
                      className="text-ink-muted hover:text-danger cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <span className="text-[11px] text-ink-muted whitespace-nowrap shrink-0 tabular-nums">
                  ({toPersianDigits(compareLaptops.length)}/{toPersianDigits(MAX_COMPARE_ITEMS)})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={clearCompare}
                aria-label="پاک کردن لیست مقایسه"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted hover:text-danger hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <Link to={`/compare?ids=${compareLaptops.map((l) => l.id).join(',')}`}>
                <Button size="sm">
                  <ArrowLeftRight className="w-4 h-4" />
                  <span>
                    مقایسه ({toPersianDigits(compareLaptops.length)})
                  </span>
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
