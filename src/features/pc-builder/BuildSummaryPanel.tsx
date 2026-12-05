import type { ReactNode } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Box,
  Check,
  CheckCircle2,
  RotateCcw,
  Share2,
  Trash2,
  Zap,
} from 'lucide-react';
import { Button } from '@/src/components/Button';
import type { PCBuild, PcPartCategory } from '@/src/types';
import { PC_CATEGORY_META, formatNumber } from '@/src/utils/format';
import { PC_CATEGORY_ICONS } from './categoryIcons';
import type { BuildEvaluation } from './compatibility';

interface BuildSummaryPanelProps {
  build: PCBuild;
  evaluation: BuildEvaluation;
  activeStep: PcPartCategory | 'preview3d';
  copiedShareLink: boolean;
  addedToInquiry: boolean;
  onSelectCategory: (category: PcPartCategory) => void;
  onOpen3DPreview: () => void;
  onRemoveSlot: (category: PcPartCategory, storageIndex?: number) => void;
  onResetBuild: () => void;
  onShareUrl: () => void;
  onAddToInquiryList: () => void;
  onInquireBuild: () => void;
}

const POWER_WARNING_PERCENT = 85;
/** Without a chosen PSU the meter is drawn against this wattage, so it still shows a rough level. */
const POWER_METER_SCALE_W = 1000;

const REMOVE_BUTTON =
  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-danger-subtle hover:text-danger cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

interface SummarySlotProps {
  category: PcPartCategory;
  label: string;
  isCurrent: boolean;
  /** One line per chosen part; storage can have several. */
  children: ReactNode;
  onSelect: () => void;
}

/** One row of the summary list: a plain grey category icon and name, then the chosen part or an "empty" line. */
function SummarySlot({ category, label, isCurrent, children, onSelect }: SummarySlotProps) {
  const Icon = PC_CATEGORY_ICONS[category];
  return (
    <li className="flex items-start gap-3 py-2.5">
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-ink-subtle" strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onSelect}
          className={`text-[11px] font-semibold cursor-pointer hover:text-accent-ink ${
            isCurrent ? 'text-accent-ink' : 'text-ink-subtle'
          }`}
        >
          {label}
        </button>
        {children}
      </div>
    </li>
  );
}

function EmptySlotLine({ onSelect }: { onSelect: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-ink-muted">انتخاب نشده</span>
      <button
        type="button"
        onClick={onSelect}
        className="text-xs font-semibold text-accent-ink hover:underline cursor-pointer"
      >
        انتخاب
      </button>
    </div>
  );
}

function ChosenPartLine({ title, onRemove }: { title: string; onRemove: () => void }) {
  return (
    <div className="flex items-center justify-between gap-1">
      <span className="truncate text-sm font-bold text-ink" title={title}>
        {title}
      </span>
      <button type="button" onClick={onRemove} aria-label={`حذف ${title}`} className={REMOVE_BUTTON}>
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function BuildSummaryPanel({
  build,
  evaluation,
  activeStep,
  copiedShareLink,
  addedToInquiry,
  onSelectCategory,
  onOpen3DPreview,
  onRemoveSlot,
  onResetBuild,
  onShareUrl,
  onAddToInquiryList,
  onInquireBuild,
}: BuildSummaryPanelProps) {
  const { status, issues, completedSteps, totalSteps, power } = evaluation;
  const progressPercent = Math.round((completedSteps / totalSteps) * 100);
  const isEmpty = completedSteps === 0;

  const statusPill =
    status === 'incompatible'
      ? { icon: AlertTriangle, text: `${formatNumber(issues.length)} ناسازگاری`, className: 'bg-danger-subtle text-danger' }
      : status === 'compatible'
      ? { icon: CheckCircle2, text: 'آماده استعلام', className: 'bg-success-subtle text-success' }
      : { icon: CheckCircle2, text: 'تا اینجا سازگار', className: 'bg-surface-muted text-ink-muted' };
  const StatusIcon = statusPill.icon;

  const meterColorClass = !power.isPsuSufficient
    ? 'bg-danger'
    : power.utilizationPercent > POWER_WARNING_PERCENT
    ? 'bg-warning'
    : 'bg-success';
  const meterPercent = power.selectedPsuWattageW
    ? power.utilizationPercent
    : Math.min(100, Math.round((power.recommendedMinimumW / POWER_METER_SCALE_W) * 100));

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
      {/* Header: progress and overall status */}
      <div className="border-b border-line p-5">
        <div className="flex items-start justify-between gap-3 pl-10 lg:pl-0">
          <div>
            <h2 className="text-lg font-extrabold text-ink">سیستم شما</h2>
            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
              {formatNumber(completedSteps)} از {formatNumber(totalSteps)} قطعه انتخاب شده
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusPill.className}`}
          >
            <StatusIcon className="h-3.5 w-3.5" />
            {statusPill.text}
          </span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="space-y-4 p-4">
        {issues.length > 0 && (
          <ul className="space-y-1.5 rounded-2xl border border-danger/30 bg-danger-subtle p-3 text-xs text-danger">
            {issues.map((issue) => (
              <li key={issue.id} className="flex items-start gap-1.5 leading-relaxed">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{issue.messageFa}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Chosen parts, one row per slot */}
        <ul className="divide-y divide-line">
          {PC_CATEGORY_META.map((cat) => {
            const isCurrent = activeStep === cat.key;
            const goToStep = () => onSelectCategory(cat.key);

            if (cat.key === 'storage') {
              return (
                <SummarySlot
                  key={cat.key}
                  category={cat.key}
                  label={cat.shortTitleFa}
                  isCurrent={isCurrent}
                  onSelect={goToStep}
                >
                  {build.storage.length === 0 ? (
                    <EmptySlotLine onSelect={goToStep} />
                  ) : (
                    build.storage.map((drive, idx) => (
                      <ChosenPartLine
                        key={`${drive.id}-${idx}`}
                        title={drive.titleFa}
                        onRemove={() => onRemoveSlot('storage', idx)}
                      />
                    ))
                  )}
                </SummarySlot>
              );
            }

            const selected = build[cat.key];
            return (
              <SummarySlot
                key={cat.key}
                category={cat.key}
                label={cat.shortTitleFa}
                isCurrent={isCurrent}
                onSelect={goToStep}
              >
                {selected ? (
                  <ChosenPartLine title={selected.titleFa} onRemove={() => onRemoveSlot(cat.key)} />
                ) : (
                  <EmptySlotLine onSelect={goToStep} />
                )}
              </SummarySlot>
            );
          })}
        </ul>

        {/* Live power meter */}
        <div className="space-y-2 rounded-2xl bg-surface-muted p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-ink">
              <Zap className="h-4 w-4 text-warning" />
              توان مصرفی
            </span>
            <span className="font-bold text-ink tabular-nums">
              پیشنهادی: {formatNumber(power.recommendedMinimumW)} وات
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div
              className={`h-full rounded-full transition-all duration-300 ${meterColorClass}`}
              style={{ width: `${meterPercent}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted tabular-nums">
            <span>
              قطعات: {formatNumber(power.partsTdpW)} وات + {formatNumber(power.safetyMarginW)} حاشیه
            </span>
            <span>
              {power.selectedPsuWattageW
                ? `پاور: ${formatNumber(power.selectedPsuWattageW)} وات`
                : 'پاور انتخاب نشده'}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <Button size="lg" fullWidth disabled={isEmpty} onClick={onInquireBuild}>
            استعلام قیمت این سیستم
          </Button>

          <div className="grid grid-cols-2 gap-2">
            {activeStep !== 'preview3d' && (
              <Button size="md" variant="secondary" onClick={onOpen3DPreview}>
                <Box className="h-4 w-4 text-accent-ink" />
                <span>نمای سه‌بعدی</span>
              </Button>
            )}
            <Button
              size="md"
              variant={addedToInquiry ? 'secondary' : 'outline'}
              disabled={isEmpty}
              onClick={onAddToInquiryList}
              className={activeStep === 'preview3d' ? 'col-span-2' : ''}
            >
              {addedToInquiry ? (
                <>
                  <Check className="h-4 w-4 text-success" />
                  <span>اضافه شد</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" />
                  <span>لیست استعلام</span>
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="ghost" disabled={isEmpty} onClick={onShareUrl}>
              {copiedShareLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  <span>لینک کپی شد</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>اشتراک لینک</span>
                </>
              )}
            </Button>
            <Button size="sm" variant="ghost" disabled={isEmpty} onClick={onResetBuild}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>پاک کردن همه</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
