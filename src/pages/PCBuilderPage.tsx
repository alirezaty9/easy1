import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  CheckCircle2,
  ChevronUp,
  History,
  X,
} from 'lucide-react';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { useInquiryModal } from '@/src/components/InquiryModal';
import { PAGE_HERO_ACTION_CLASS, PageHero } from '@/src/components/PageHero';
import { STUDIO_IMAGES } from '@/src/data/laptops';
import { ALL_PC_PARTS } from '@/src/data/pcParts';
import { PRESET_BUILDS, resolvePresetToBuild } from '@/src/data/presets';
import { BuildSummaryPanel } from '@/src/features/pc-builder/BuildSummaryPanel';
import { CaseInterior3D } from '@/src/features/pc-builder/CaseInterior3D';
import {
  EMPTY_PC_BUILD,
  checkPartCompatibility,
  evaluateBuildCompatibility,
} from '@/src/features/pc-builder/compatibility';
import { PartCard } from '@/src/features/pc-builder/PartCard';
import { SearchInput } from '@/src/components/SearchInput';
import {
  decodeBuildFromSearchParams,
  deserializeBuildIds,
  encodeBuildToSearchParams,
  serializeBuildIds,
} from '@/src/features/pc-builder/urlEncoding';
import { useInquiryList } from '@/src/hooks/useInquiryList';
import type { AnyPcPart, PCBuild, PcPartCategory, PresetBuild } from '@/src/types';
import { PC_CATEGORY_META, formatNumber } from '@/src/utils/format';

const BUILD_STORAGE_KEY = 'easy1_pc_build_v1';
const FIRST_STEP: PcPartCategory = PC_CATEGORY_META[0].key;

/** True when every word the user typed appears in the part's brand, name, Persian title or short spec. */
function partMatchesQuery(part: AnyPcPart, query: string): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = `${part.brand} ${part.name} ${part.titleFa} ${part.shortSpecFa}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

type WizardStepId = PcPartCategory | 'preview3d';

interface WizardStepNode {
  id: WizardStepId;
  stepNumber: number;
  shortTitleFa: string;
}

const WIZARD_STEPS: WizardStepNode[] = [
  ...PC_CATEGORY_META.map((c) => ({
    id: c.key as WizardStepId,
    stepNumber: c.stepNumber,
    shortTitleFa: c.shortTitleFa,
  })),
  {
    id: 'preview3d',
    stepNumber: 9,
    shortTitleFa: 'نمای سه‌بعدی',
  },
];

function isStepFilled(build: PCBuild, stepId: WizardStepId): boolean {
  if (stepId === 'preview3d') return PC_CATEGORY_META.every((c) => isStepFilled(build, c.key));
  if (stepId === 'storage') return build.storage.length > 0;
  return Boolean(build[stepId]);
}

/** Where to resume: the first step still empty, or the 3D view when everything is chosen. */
function firstOpenStep(build: PCBuild): WizardStepId {
  return WIZARD_STEPS.find((step) => !isStepFilled(build, step.id))?.id ?? 'preview3d';
}

export function PCBuilderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showIncompatible, setShowIncompatible] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [addedToInquiry, setAddedToInquiry] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [partQuery, setPartQuery] = useState('');

  const { openInquiry } = useInquiryModal();
  const { addPcBuild } = useInquiryList();

  const [build, setBuild] = useState<PCBuild>(() => {
    const fromUrl = decodeBuildFromSearchParams(searchParams);
    if (fromUrl) return fromUrl;
    try {
      const saved = localStorage.getItem(BUILD_STORAGE_KEY);
      if (saved) return deserializeBuildIds(saved);
    } catch {
      // Ignore storage errors
    }
    return EMPTY_PC_BUILD;
  });
  const [activeStep, setActiveStep] = useState<WizardStepId>(() => firstOpenStep(build));
  const [showRestoredNotice, setShowRestoredNotice] = useState(() =>
    PC_CATEGORY_META.some((c) => isStepFilled(build, c.key))
  );

  useEffect(() => {
    try {
      localStorage.setItem(BUILD_STORAGE_KEY, serializeBuildIds(build));
    } catch {
      // Ignore storage errors
    }
    const nextParams = encodeBuildToSearchParams(build);
    setSearchParams(nextParams, { replace: true });
    setAddedToInquiry(false);
  }, [build, setSearchParams]);

  useEffect(() => {
    setShowIncompatible(false);
    setPartQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeStep]);

  const evaluation = useMemo(() => evaluateBuildCompatibility(build), [build]);
  const is3DStep = activeStep === 'preview3d';
  const activeCategory: PcPartCategory = is3DStep ? FIRST_STEP : activeStep;
  const activeMeta =
    PC_CATEGORY_META.find((item) => item.key === activeCategory) ?? PC_CATEGORY_META[0];
  const categoryParts: AnyPcPart[] = ALL_PC_PARTS[activeCategory];

  const partsWithCompatibility = useMemo(() => {
    if (is3DStep) return [];
    return categoryParts
      .filter((part) => partMatchesQuery(part, partQuery))
      .map((part) => ({
        part,
        compatibility: checkPartCompatibility(activeCategory, part, build),
      }));
  }, [is3DStep, categoryParts, activeCategory, build, partQuery]);
  const isPartSelected = (part: AnyPcPart): { selected: boolean; count: number } => {
    if (part.category === 'storage') {
      const count = build.storage.filter((d) => d.id === part.id).length;
      return { selected: count > 0, count };
    }
    const current = build[part.category];
    return { selected: current?.id === part.id, count: current?.id === part.id ? 1 : 0 };
  };

  // A part already in the build stays in the main list even if it no longer fits (e.g. no free slot).
  const isShownByDefault = (e: (typeof partsWithCompatibility)[number]) =>
    e.compatibility.compatible || isPartSelected(e.part).selected;
  const compatibleParts = partsWithCompatibility.filter(isShownByDefault);
  const incompatibleParts = partsWithCompatibility.filter((e) => !isShownByDefault(e));

  const activeStepIndex = WIZARD_STEPS.findIndex((s) => s.id === activeStep);
  const prevStepNode = activeStepIndex > 0 ? WIZARD_STEPS[activeStepIndex - 1] : null;
  const nextStepNode =
    activeStepIndex < WIZARD_STEPS.length - 1 ? WIZARD_STEPS[activeStepIndex + 1] : null;

  const isStepCompleted = (stepId: WizardStepId): boolean => isStepFilled(build, stepId);

  const handleSelectPart = (part: AnyPcPart) => {
    if (is3DStep) return;
    const check = checkPartCompatibility(activeCategory, part, build);
    if (!check.compatible) return;

    setBuild((prev) => {
      switch (part.category) {
        case 'cpu':
          return { ...prev, cpu: part };
        case 'motherboard':
          return { ...prev, motherboard: part };
        case 'ram':
          return { ...prev, ram: part };
        case 'gpu':
          return { ...prev, gpu: part };
        case 'storage':
          return { ...prev, storage: [...prev.storage, part] };
        case 'psu':
          return { ...prev, psu: part };
        case 'case':
          return { ...prev, case: part };
        case 'cooler':
          return { ...prev, cooler: part };
      }
    });
    // No auto-advance: the shopper reviews the choice and presses «مرحله بعد» themselves.
  };

  const handleRemoveSlot = (category: PcPartCategory, storageIndex?: number) => {
    setBuild((prev) => {
      if (category === 'storage') {
        if (typeof storageIndex === 'number') {
          return {
            ...prev,
            storage: prev.storage.filter((_, idx) => idx !== storageIndex),
          };
        }
        return { ...prev, storage: [] };
      }
      return { ...prev, [category]: null };
    });
  };

  const handleRemoveOneStorage = (partId: string) => {
    setBuild((prev) => {
      const index = prev.storage.map((d) => d.id).lastIndexOf(partId);
      if (index === -1) return prev;
      return { ...prev, storage: prev.storage.filter((_, idx) => idx !== index) };
    });
  };

  const handleApplyPreset = (preset: PresetBuild) => {
    setShowRestoredNotice(false);
    setBuild(resolvePresetToBuild(preset));
    setActiveStep('preview3d');
  };

  const handleResetBuild = () => {
    setShowRestoredNotice(false);
    setBuild(EMPTY_PC_BUILD);
    setActiveStep(FIRST_STEP);
  };

  const handleShareUrl = async () => {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 2200);
    } catch {
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 2200);
    }
  };

  const handleAddToInquiryList = () => {
    addPcBuild(build, evaluation.power.recommendedMinimumW);
    setAddedToInquiry(true);
  };

  const handleInquireBuild = () => {
    setMobileSheetOpen(false);
    openInquiry({
      kind: 'pc-build',
      build,
      estimatedWattageW: evaluation.power.recommendedMinimumW,
    });
  };



  const currentStepDone = isStepCompleted(activeStep);
  const nextLabel =
    activeCategory === 'storage' && build.storage.length > 0
      ? 'تأیید و مرحله بعد'
      : nextStepNode?.id === 'preview3d'
      ? 'نمای سه‌بعدی'
      : 'مرحله بعد';

  const goToStep = (stepId: WizardStepId) => {
    setActiveStep(stepId);
    setMobileSheetOpen(false);
  };

  const summaryPanel = (
    <BuildSummaryPanel
      build={build}
      evaluation={evaluation}
      activeStep={activeStep}
      copiedShareLink={copiedShareLink}
      addedToInquiry={addedToInquiry}
      onSelectCategory={goToStep}
      onOpen3DPreview={() => goToStep('preview3d')}
      onRemoveSlot={handleRemoveSlot}
      onResetBuild={handleResetBuild}
      onShareUrl={handleShareUrl}
      onAddToInquiryList={handleAddToInquiryList}
      onInquireBuild={handleInquireBuild}
    />
  );

  const stepNavButtons = (
    <>
      {prevStepNode && (
        <Button variant="outline" onClick={() => setActiveStep(prevStepNode.id)} aria-label="مرحله قبل" className="px-3">
          <ArrowRight className="h-4 w-4" />
          <span className="hidden sm:inline">قبلی</span>
        </Button>
      )}
      {nextStepNode ? (
        <Button
          variant={currentStepDone ? 'primary' : 'outline'}
          onClick={() => setActiveStep(nextStepNode.id)}
        >
          <span>{currentStepDone ? nextLabel : 'فعلاً رد شو'}</span>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      ) : (
        <Button disabled={evaluation.completedSteps === 0} onClick={handleInquireBuild}>
          استعلام قیمت
        </Button>
      )}
    </>
  );

  const renderPartList = (entries: typeof partsWithCompatibility) =>
    entries.map(({ part, compatibility }) => {
      const sel = isPartSelected(part);
      return (
        <PartCard
          key={part.id}
          part={part}
          compatibility={compatibility}
          isSelected={sel.selected}
          isMultiSelect={activeMeta.multiSelect}
          selectedCount={sel.count}
          onSelect={() => handleSelectPart(part)}
          onDecrement={() => handleRemoveOneStorage(part.id)}
        />
      );
    });

  const listExpanded = showIncompatible || compatibleParts.length === 0;

  return (
    <>
      <Helmet>
        <title>اسمبل آنلاین کیس و نمای سه‌بعدی | easy1</title>
        <meta
          name="description"
          content="اسمبل مرحله‌به‌مرحله کیس در easy1 به ترتیب قطعات اصلی با بررسی هوشمند سازگاری و نمایش سه‌بعدی داخل کیس."
        />
      </Helmet>

      <PageHero
        title="اسمبل آنلاین کیس"
        image={STUDIO_IMAGES.heroWorkstation}
        description="قطعه‌ها را به ترتیب انتخاب کنید. در هر مرحله فقط قطعه‌هایی را می‌بینید که با انتخاب‌های قبلی‌تان جور هستند."
      >
        <span className="w-full text-xs text-ink-subtle sm:w-auto">یا از یک سیستم آماده شروع کنید:</span>
        {PRESET_BUILDS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => handleApplyPreset(preset)}
            title={preset.subtitleFa}
            className={PAGE_HERO_ACTION_CLASS}
          >
            {preset.titleFa}
          </button>
        ))}
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pb-16">
        {showRestoredNotice && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-accent/30 bg-accent-subtle px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <History className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink">سیستم نیمه‌کاره‌ی قبلی‌تان برگشت</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  قطعه‌هایی که دفعه‌ی قبل انتخاب کرده بودید سر جایشان هستند و از اولین مرحله‌ی خالی ادامه می‌دهید.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button size="sm" variant="outline" onClick={handleResetBuild}>
                شروع از اول
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowRestoredNotice(false)}>
                باشه
              </Button>
            </div>
          </div>
        )}

        {/* Step track */}
        <nav
          aria-label="مراحل اسمبل کیس"
          className="rounded-2xl border border-line bg-surface px-3 py-4 shadow-soft sm:px-5"
        >
          <ol className="flex items-start">
            {WIZARD_STEPS.map((step, index) => {
              const isActive = activeStep === step.id;
              const filled = isStepCompleted(step.id);
              const passed = filled && index < activeStepIndex;
              const isLast = index === WIZARD_STEPS.length - 1;
              return (
                <li key={step.id} className="relative flex flex-1 flex-col items-center">
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-4 right-1/2 h-0.5 w-full ${
                        index < activeStepIndex ? 'bg-accent' : 'bg-line'
                      }`}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveStep(step.id)}
                    aria-current={isActive ? 'step' : undefined}
                    aria-label={`${step.shortTitleFa}${filled ? '، انتخاب شده' : ''}`}
                    className="group relative z-10 flex flex-col items-center gap-2 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-all ${
                        isActive
                          ? 'bg-accent text-on-accent ring-4 ring-accent/20'
                          : passed
                          ? 'bg-accent text-on-accent'
                          : filled
                          ? 'border-2 border-accent bg-accent-subtle text-accent-ink'
                          : 'border-2 border-line bg-surface text-ink-muted group-hover:border-accent'
                      }`}
                    >
                      {step.id === 'preview3d' ? (
                        <Box className="h-4 w-4" />
                      ) : passed ? (
                        <Check className="h-4 w-4" strokeWidth={3} />
                      ) : (
                        formatNumber(step.stepNumber)
                      )}
                    </span>
                    <span
                      className={`hidden max-w-[5.5rem] text-center text-[11px] leading-tight lg:block xl:text-xs ${
                        isActive ? 'font-bold text-ink' : 'text-ink-muted group-hover:text-ink'
                      }`}
                    >
                      {step.shortTitleFa}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-accent-ink tabular-nums">
                  مرحله {formatNumber(activeStepIndex + 1)} از {formatNumber(WIZARD_STEPS.length)}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-ink">
                  {is3DStep ? 'سیستم شما، داخل کیس' : activeMeta.titleFa}
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-muted">
                  {is3DStep
                    ? 'همه‌ی قطعه‌هایی که انتخاب کردید داخل کیس چیده شده‌اند. کیس را بچرخانید، شیشه را باز کنید یا قطعه‌ها را جدا از هم ببینید.'
                    : activeMeta.descriptionFa}
                </p>
              </div>
              <div className="hidden shrink-0 items-center gap-2 lg:flex">{stepNavButtons}</div>
            </div>

            {is3DStep ? (
              <div className="mt-6">
                <CaseInterior3D build={build} />
              </div>
            ) : (
              <section aria-label={`گزینه‌های ${activeMeta.shortTitleFa}`} className="mt-6">
                {activeMeta.multiSelect && (
                  <p className="mb-3 rounded-xl bg-surface-muted px-4 py-2.5 text-sm text-ink-muted">
                    از هر حافظه می‌توانید چند عدد بگذارید. با + و − تعدادش را تنظیم کنید و آخر کار «تأیید و مرحله بعد» را بزنید.
                  </p>
                )}

                <SearchInput
                  aria-label={`جستجو در ${activeMeta.shortTitleFa}`}
                  value={partQuery}
                  onValueChange={setPartQuery}
                  placeholder={`جستجو در ${activeMeta.shortTitleFa}، مثلاً برند یا مدل`}
                  className="mb-4 sm:max-w-sm"
                />

                {partsWithCompatibility.length === 0 ? (
                  <Card className="text-center">
                    <p className="text-sm text-ink-muted">
                      قطعه‌ای با «{partQuery}» پیدا نشد. عبارت دیگری امتحان کنید.
                    </p>
                  </Card>
                ) : compatibleParts.length === 0 ? (
                  <Card className="space-y-2 text-center">
                    <p className="text-base font-bold text-ink">
                      هیچ گزینه‌ای با انتخاب‌های قبلی‌تان جور نیست
                    </p>
                    <p className="text-sm text-ink-muted">
                      دلیلش زیر هر گزینه نوشته شده است. یکی از قطعه‌های قبلی را از خلاصه‌ی سیستم عوض کنید.
                    </p>
                  </Card>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{renderPartList(compatibleParts)}</div>
                )}

                {incompatibleParts.length > 0 && (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => setShowIncompatible((prev) => !prev)}
                      aria-expanded={listExpanded}
                      className="text-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline cursor-pointer"
                    >
                      {listExpanded
                        ? `پنهان کردن ${formatNumber(incompatibleParts.length)} گزینه‌ی ناسازگار`
                        : `${formatNumber(incompatibleParts.length)} گزینه‌ی دیگر با انتخاب‌های قبلی‌تان جور نیست؛ نشان بده چرا`}
                    </button>
                    {listExpanded && (
                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {renderPartList(incompatibleParts)}
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}
          </div>

          <aside className="sticky top-24 hidden lg:col-span-4 lg:block">{summaryPanel}</aside>
        </div>
      </div>

      {/* Mobile bottom bar: progress, summary and step navigation */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 shadow-card backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="flex min-w-0 items-center gap-2 rounded-xl px-1 py-1 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {evaluation.status === 'incompatible' ? (
              <AlertTriangle className="h-5 w-5 shrink-0 text-danger" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
            )}
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-ink tabular-nums">
                {formatNumber(evaluation.completedSteps)} از {formatNumber(8)} قطعه
              </span>
              <span className="block truncate text-xs text-ink-muted">خلاصه سیستم</span>
            </span>
            <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
          </button>
          <div className="flex shrink-0 items-center gap-2">{stepNavButtons}</div>
        </div>
      </div>

      {mobileSheetOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
          <div className="fixed inset-0 bg-ink/45 backdrop-blur-xs" onClick={() => setMobileSheetOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="خلاصه سیستم"
            className="relative z-10 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-canvas p-3 shadow-card"
          >
            <button
              type="button"
              aria-label="بستن خلاصه سیستم"
              onClick={() => setMobileSheetOpen(false)}
              className="absolute top-6 left-6 z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl text-on-accent hover:bg-on-accent/15 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            {summaryPanel}
          </div>
        </div>
      )}
    </>
  );
}
