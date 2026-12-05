import { AlertTriangle, Check, Plus } from 'lucide-react';
import { Button } from '@/src/components/Button';
import type { AnyPcPart } from '@/src/types';
import { toPersianDigits } from '@/src/utils/format';
import type { PartCompatibilityCheck } from './compatibility';

interface PartCardProps {
  part: AnyPcPart;
  compatibility: PartCompatibilityCheck;
  isSelected: boolean;
  isMultiSelect?: boolean;
  selectedCount?: number;
  onSelect: () => void;
}

export function PartCard({
  part,
  compatibility,
  isSelected,
  isMultiSelect = false,
  selectedCount = 0,
  onSelect,
}: PartCardProps) {
  const { compatible, reasons } = compatibility;
  const tooltipText = !compatible ? reasons.join(' ') : undefined;

  return (
    <div
      title={tooltipText}
      className={`group relative rounded-2xl border p-4 sm:p-5 transition-all duration-150 ${
        !compatible
          ? 'border-line bg-surface-muted/60 opacity-60'
          : isSelected
          ? 'border-accent bg-accent-subtle/35 shadow-soft'
          : 'border-line bg-surface hover:border-line-strong hover:shadow-soft'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-semibold text-ink">{part.brand}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {part.category === 'psu'
                ? `${toPersianDigits(part.wattage)} وات`
                : part.tdpW > 0
                ? `مصرف ${toPersianDigits(part.tdpW)} وات`
                : 'مصرف ناچیز'}
            </span>
            {isMultiSelect && selectedCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-accent-ink tabular-nums">
                  {toPersianDigits(selectedCount)} عدد در سیستم
                </span>
              </>
            )}
          </div>

          <h3 className="text-base font-bold text-ink">{part.titleFa}</h3>
          <p className="text-xs text-ink-muted">{part.name}</p>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pt-0.5">
            {part.shortSpecFa}
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <Button
            size="sm"
            variant={isSelected && !isMultiSelect ? 'secondary' : compatible ? 'primary' : 'outline'}
            disabled={!compatible}
            aria-disabled={!compatible}
            onClick={onSelect}
            title={tooltipText}
          >
            {isMultiSelect ? (
              <>
                <Plus className="w-4 h-4" />
                <span>افزودن درایو</span>
              </>
            ) : isSelected ? (
              <>
                <Check className="w-4 h-4 text-success" />
                <span>انتخاب شده</span>
              </>
            ) : (
              <span>انتخاب قطعه</span>
            )}
          </Button>
        </div>
      </div>

      {!compatible && reasons.length > 0 && (
        <div
          role="note"
          className="mt-3 pt-3 border-t border-line flex items-start gap-2 text-xs font-medium text-danger"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            {reasons.map((reason) => (
              <p key={reason}>{reason}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
