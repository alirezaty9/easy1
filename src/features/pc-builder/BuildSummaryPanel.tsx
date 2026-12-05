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
import { PC_CATEGORY_META, toPersianDigits } from '@/src/utils/format';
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

  const statusBanner = (() => {
    if (status === 'incompatible') {
      return {
        wrapper: 'bg-danger-subtle text-danger',
        icon: <AlertTriangle className="w-5 h-5 shrink-0" />,
        title: 'تداخل سازگاری شناسایی شد',
        subtitle: `${toPersianDigits(issues.length)} مورد نیاز به اصلاح دارد.`,
      };
    }
    if (status === 'compatible') {
      return {
        wrapper: 'bg-success-subtle text-success',
        icon: <CheckCircle2 className="w-5 h-5 shrink-0" />,
        title: 'تمامی قطعات کاملاً سازگار هستند',
        subtitle: 'سیستم آماده استعلام قیمت و اسمبل است.',
      };
    }
    return {
      wrapper: 'bg-surface-muted text-ink',
      icon: <CheckCircle2 className="w-5 h-5 shrink-0 text-accent-ink" />,
      title: 'قطعات انتخاب‌شده با هم سازگارند',
      subtitle: `${toPersianDigits(totalSteps - completedSteps)} مرحله دیگر باقی مانده است.`,
    };
  })();

  const meterColorClass = !power.isPsuSufficient
    ? 'bg-danger'
    : power.utilizationPercent > 85
    ? 'bg-warning'
    : 'bg-accent';

  return (
    <div className="space-y-5">
      {/* Status Banner */}
      <div className={`rounded-2xl p-4 flex items-start gap-3 ${statusBanner.wrapper}`}>
        {statusBanner.icon}
        <div className="min-w-0">
          <p className="text-sm font-bold">{statusBanner.title}</p>
          <p className="text-xs mt-0.5 opacity-90">{statusBanner.subtitle}</p>
        </div>
      </div>

      {issues.length > 0 && (
        <ul className="space-y-1.5 text-xs text-danger bg-danger-subtle/60 rounded-xl p-3">
          {issues.map((issue) => (
            <li key={issue.id} className="leading-relaxed">
              • {issue.messageFa}
            </li>
          ))}
        </ul>
      )}

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-ink-muted">پیشرفت تکمیل سیستم</span>
          <span className="font-bold text-ink tabular-nums">
            {toPersianDigits(completedSteps)} از {toPersianDigits(totalSteps)} قطعه
          </span>
        </div>
        <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Live Power Meter */}
      <div className="rounded-2xl border border-line bg-surface-muted/70 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Zap className="w-4 h-4 text-accent-ink" />
            <span>سنجشگر توان مصرفی</span>
          </div>
          <span className="text-xs font-bold text-ink tabular-nums">
            پیشنهادی: {toPersianDigits(power.recommendedMinimumW)} وات
          </span>
        </div>

        <div className="h-2 rounded-full bg-surface overflow-hidden border border-line">
          <div
            className={`h-full rounded-full transition-all duration-300 ${meterColorClass}`}
            style={{
              width: `${
                power.selectedPsuWattageW
                  ? power.utilizationPercent
                  : Math.min(100, Math.round((power.recommendedMinimumW / 1000) * 100))
              }%`,
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted tabular-nums">
          <span>
            مصرف قطعات: {toPersianDigits(power.partsTdpW)} وات (+{toPersianDigits(power.safetyMarginW)}{' '}
            حاشیه)
          </span>
          <span>
            {power.selectedPsuWattageW
              ? `پاور انتخابی: ${toPersianDigits(power.selectedPsuWattageW)} وات`
              : 'پاور هنوز انتخاب نشده'}
          </span>
        </div>
      </div>

      {/* Chosen Parts List */}
      <div className="divide-y divide-line border-y border-line">
        {PC_CATEGORY_META.map((cat) => {
          const isCurrent = activeStep === cat.key;
          if (cat.key === 'storage') {
            return (
              <div key={cat.key} className="py-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.key)}
                    className={`text-right text-xs font-semibold cursor-pointer hover:text-accent-ink ${
                      isCurrent ? 'text-accent-ink' : 'text-ink-muted'
                    }`}
                  >
                    {toPersianDigits(cat.stepNumber)}. {cat.shortTitleFa}
                  </button>
                  {build.storage.length === 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.key)}
                      className="text-xs text-accent-ink hover:underline cursor-pointer"
                    >
                      انتخاب
                    </button>
                  )}
                </div>

                {build.storage.map((drive, idx) => (
                  <div
                    key={`${drive.id}-${idx}`}
                    className="flex items-center justify-between gap-2 text-xs text-ink pr-3"
                  >
                    <span className="truncate font-medium">{drive.titleFa}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveSlot('storage', idx)}
                      aria-label={`حذف ${drive.titleFa}`}
                      className="p-1 text-ink-muted hover:text-danger cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            );
          }

          const selected = build[cat.key];
          return (
            <div key={cat.key} className="py-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onSelectCategory(cat.key)}
                className="min-w-0 text-right flex-1 cursor-pointer group"
              >
                <span
                  className={`block text-[11px] font-medium ${
                    isCurrent ? 'text-accent-ink' : 'text-ink-muted group-hover:text-ink'
                  }`}
                >
                  {toPersianDigits(cat.stepNumber)}. {cat.shortTitleFa}
                </span>
                <span className="block text-xs font-semibold text-ink truncate mt-0.5">
                  {selected ? selected.titleFa : 'انتخاب نشده'}
                </span>
              </button>

              {selected ? (
                <button
                  type="button"
                  onClick={() => onRemoveSlot(cat.key)}
                  aria-label={`حذف ${selected.titleFa}`}
                  className="p-1.5 rounded-lg text-ink-muted hover:text-danger hover:bg-surface-muted cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.key)}
                  className="text-xs text-accent-ink hover:underline cursor-pointer shrink-0"
                >
                  انتخاب
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Primary Actions */}
      <div className="space-y-2.5 pt-1">
        {activeStep !== 'preview3d' && (
          <Button
            size="md"
            variant="secondary"
            fullWidth
            onClick={onOpen3DPreview}
          >
            <Box className="w-4 h-4 text-accent-ink" />
            <span>نمای سه‌بعدی داخل کیس</span>
          </Button>
        )}

        <Button
          size="lg"
          fullWidth
          disabled={completedSteps === 0}
          onClick={onInquireBuild}
        >
          استعلام قیمت این سیستم
        </Button>

        <Button
          size="md"
          variant={addedToInquiry ? 'secondary' : 'outline'}
          fullWidth
          disabled={completedSteps === 0}
          onClick={onAddToInquiryList}
        >
          {addedToInquiry ? (
            <>
              <Check className="w-4 h-4 text-success" />
              <span>به لیست استعلام اضافه شد</span>
            </>
          ) : (
            <>
              <Bookmark className="w-4 h-4" />
              <span>افزودن سیستم به لیست استعلام</span>
            </>
          )}
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="ghost"
            disabled={completedSteps === 0}
            onClick={onShareUrl}
          >
            {copiedShareLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-success" />
                <span>لینک کپی شد</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>اشتراک لینک</span>
              </>
            )}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            disabled={completedSteps === 0}
            onClick={onResetBuild}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>پاک کردن همه</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
