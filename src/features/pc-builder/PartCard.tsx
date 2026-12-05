import type { ReactNode } from 'react';
import { AlertTriangle, Check, Minus, Plus } from 'lucide-react';
import type { AnyPcPart } from '@/src/types';
import { formatNumber } from '@/src/utils/format';
import type { PartCompatibilityCheck } from './compatibility';
import { partKeySpecs } from './keySpecs';

interface PartCardProps {
  part: AnyPcPart;
  compatibility: PartCompatibilityCheck;
  isSelected: boolean;
  isMultiSelect?: boolean;
  selectedCount?: number;
  onSelect: () => void;
  /** Multi-select steps only: removes one of this part from the build. */
  onDecrement?: () => void;
}

const SPEC_SEPARATOR = '·';

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

const STEPPER_BUTTON = `inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING}`;

/** Normalises the spacing around "·" in the short spec, for the small line under the figures. */
function specLine(spec: string): string {
  return spec
    .split(SPEC_SEPARATOR)
    .map((item) => item.trim())
    .filter(Boolean)
    .join(` ${SPEC_SEPARATOR} `);
}

function cardClasses(compatible: boolean, highlighted: boolean): string {
  if (highlighted) return 'border-accent ring-1 ring-accent shadow-card';
  if (!compatible) return 'border-line';
  return 'border-line hover:border-line-strong hover:shadow-card hover:-translate-y-0.5';
}

/** Card top: brand and name, the three key figures side by side, then the full spec in one small line. */
function PartBody({ part, dimmed, corner }: { part: AnyPcPart; dimmed: boolean; corner?: ReactNode }) {
  return (
    <span className={`flex flex-1 flex-col p-5 ${dimmed ? 'opacity-55' : ''}`}>
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-xs font-medium text-ink-subtle">{part.brand}</span>
          <span className="mt-1 block text-base font-bold leading-snug text-ink">{part.titleFa}</span>
        </span>
        {corner}
      </span>
      <span className="mt-5 grid grid-cols-3 gap-2">
        {partKeySpecs(part).map(({ value, label }) => (
          <span key={label} className="rounded-xl bg-surface-muted px-2 py-4 text-center">
            <span dir="ltr" className="block text-lg font-extrabold leading-none text-ink tabular-nums">
              {value}
            </span>
            <span className="mt-2 block text-[11px] leading-tight text-ink-subtle">{label}</span>
          </span>
        ))}
      </span>
      <span aria-hidden="true" className="min-h-5 flex-1" />
      <span className="block border-t border-line pt-3.5 text-xs leading-relaxed text-ink-muted">{specLine(part.shortSpecFa)}</span>
    </span>
  );
}

/** Card bottom strip, only when there is something to act on or explain. */
function PartFooter({ highlighted, children }: { highlighted: boolean; children: ReactNode }) {
  return (
    <span
      className={`flex min-h-12 items-center justify-between gap-3 border-t px-4 py-2 ${
        highlighted ? 'border-accent/30 bg-accent-subtle' : 'border-line'
      }`}
    >
      {children}
    </span>
  );
}

function IncompatibleReason({ reasons }: { reasons: string[] }) {
  return (
    <span className="flex items-start gap-1.5 text-right text-xs leading-relaxed text-danger">
      <AlertTriangle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{reasons.join(' ')}</span>
    </span>
  );
}

export function PartCard({
  part,
  compatibility,
  isSelected,
  isMultiSelect = false,
  selectedCount = 0,
  onSelect,
  onDecrement,
}: PartCardProps) {
  const { compatible, reasons } = compatibility;
  const highlighted = isMultiSelect ? selectedCount > 0 : isSelected;
  const showReason = !compatible && reasons.length > 0;
  const base = `group flex h-full min-h-64 w-full flex-col overflow-hidden rounded-2xl border bg-surface text-right transition-all duration-200 ${cardClasses(compatible, highlighted)}`;

  if (!isMultiSelect) {
    return (
      <button
        type="button"
        onClick={onSelect}
        disabled={!compatible}
        aria-pressed={isSelected}
        className={`${base} ${compatible ? 'cursor-pointer' : 'cursor-not-allowed'} ${FOCUS_RING}`}
      >
        <PartBody
          part={part}
          dimmed={!compatible}
          corner={
            compatible && (
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  isSelected ? 'border-accent bg-accent text-on-accent' : 'border-line-strong group-hover:border-accent'
                }`}
              >
                {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
            )
          }
        />
        {showReason && (
          <PartFooter highlighted={false}>
            <IncompatibleReason reasons={reasons} />
          </PartFooter>
        )}
      </button>
    );
  }

  // Multi-select (storage): a counter, so a drive can be added or removed one at a time.
  return (
    <div className={base}>
      <PartBody part={part} dimmed={!compatible && selectedCount === 0} />
      <PartFooter highlighted={highlighted}>
        <span className="text-xs text-ink-muted">{selectedCount > 0 ? 'در سیستم شما' : 'قابل انتخاب چندتایی'}</span>
        {showReason && selectedCount === 0 ? (
          <IncompatibleReason reasons={reasons} />
        ) : selectedCount === 0 ? (
          <button
            type="button"
            onClick={onSelect}
            disabled={!compatible}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full bg-accent px-3.5 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING}`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>افزودن</span>
          </button>
        ) : (
          <span className="flex items-center gap-1 rounded-full border border-accent/40 bg-surface p-0.5">
            <button
              type="button"
              onClick={onSelect}
              disabled={!compatible}
              aria-label={`یک ${part.titleFa} دیگر اضافه کن`}
              className={`${STEPPER_BUTTON} bg-accent text-on-accent hover:bg-accent-hover`}
            >
              <Plus className="h-4 w-4" />
            </button>
            <span className="min-w-6 text-center text-sm font-bold text-ink tabular-nums" aria-live="polite">
              {formatNumber(selectedCount)}
            </span>
            <button
              type="button"
              onClick={onDecrement}
              aria-label={`یک ${part.titleFa} کم کن`}
              className={`${STEPPER_BUTTON} text-ink hover:bg-surface-muted`}
            >
              <Minus className="h-4 w-4" />
            </button>
          </span>
        )}
      </PartFooter>
    </div>
  );
}
