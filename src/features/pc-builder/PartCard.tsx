import { AlertTriangle, Check, Minus, Plus } from 'lucide-react';
import type { AnyPcPart } from '@/src/types';
import { formatNumber } from '@/src/utils/format';
import type { PartCompatibilityCheck } from './compatibility';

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

const STEPPER_BUTTON =
  'inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

function powerLabel(part: AnyPcPart): string {
  if (part.category === 'psu') return `${formatNumber(part.wattage)} وات`;
  if (part.tdpW > 0) return `مصرف ${formatNumber(part.tdpW)} وات`;
  return 'مصرف ناچیز';
}

/** "10 هسته · سوکت LGA1700" becomes two chips, so options can be compared at a glance. */
function specChips(spec: string): string[] {
  return spec
    .split(SPEC_SEPARATOR)
    .map((item) => item.trim())
    .filter(Boolean);
}

function cardClasses(compatible: boolean, highlighted: boolean): string {
  if (highlighted) return 'border-accent bg-accent-subtle';
  if (!compatible) return 'border-transparent bg-surface-muted';
  return 'border-line bg-surface hover:border-accent/50 hover:shadow-soft';
}

function PartDetails({
  part,
  compatibility,
  dimmed,
}: {
  part: AnyPcPart;
  compatibility: PartCompatibilityCheck;
  dimmed: boolean;
}) {
  return (
    <span className="block min-w-0 flex-1">
      <span className={`block ${dimmed ? 'opacity-60' : ''}`}>
        <span className="flex items-center justify-between gap-3 text-xs text-ink-muted">
          <span className="font-semibold text-ink">{part.brand}</span>
          <span className="tabular-nums">{powerLabel(part)}</span>
        </span>
        <span className="mt-1 block text-[15px] font-bold leading-snug text-ink">{part.titleFa}</span>
        <span className="mt-2.5 flex flex-wrap gap-1.5">
          {specChips(part.shortSpecFa).map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] text-ink-muted"
            >
              {chip}
            </span>
          ))}
        </span>
      </span>
      {!compatibility.compatible && compatibility.reasons.length > 0 && (
        <span className="mt-3 flex items-start gap-1.5 text-xs text-danger">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{compatibility.reasons.join(' ')}</span>
        </span>
      )}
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
  const { compatible } = compatibility;
  const highlighted = isMultiSelect ? selectedCount > 0 : isSelected;
  const base = `flex w-full flex-col gap-4 rounded-2xl border-2 p-4 text-right transition-all ${cardClasses(compatible, highlighted)}`;

  if (!isMultiSelect) {
    return (
      <button
        type="button"
        onClick={onSelect}
        disabled={!compatible}
        aria-pressed={isSelected}
        className={`group ${base} flex-row items-start ${compatible ? 'cursor-pointer' : 'cursor-not-allowed'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas`}
      >
        <PartDetails part={part} compatibility={compatibility} dimmed={!compatible} />
        {compatible && (
          <span
            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
              isSelected ? 'border-accent bg-accent text-on-accent' : 'border-line-strong group-hover:border-accent'
            }`}
          >
            {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
        )}
      </button>
    );
  }

  // Multi-select (storage): a counter, so a drive can be added or removed one at a time.
  return (
    <div className={base}>
      <PartDetails part={part} compatibility={compatibility} dimmed={!compatible && selectedCount === 0} />
      <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="text-xs text-ink-muted tabular-nums">
          {selectedCount > 0 ? `${formatNumber(selectedCount)} عدد در سیستم شما` : 'هنوز اضافه نشده'}
        </span>
        {selectedCount === 0 ? (
          <button
            type="button"
            onClick={onSelect}
            disabled={!compatible}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-accent px-3.5 text-xs font-semibold text-on-accent transition-colors hover:bg-accent-hover cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>افزودن</span>
          </button>
        ) : (
          <div className="flex items-center gap-1 rounded-full border border-accent/40 bg-surface p-0.5">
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
          </div>
        )}
      </div>
    </div>
  );
}
