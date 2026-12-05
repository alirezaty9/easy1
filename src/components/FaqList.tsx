import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '@/src/types';

interface FaqListProps {
  items: FaqItem[];
}

/** Accordion of questions; the first one starts open. */
export function FaqList({ items }: FaqListProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
      {items.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-right text-sm font-semibold text-ink transition-colors hover:bg-surface-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:text-base"
            >
              <span>{faq.question}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-ink-muted">{faq.answer}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
