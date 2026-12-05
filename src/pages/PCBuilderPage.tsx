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
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { useInquiryModal } from '@/src/components/InquiryModal';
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
import {
  decodeBuildFromSearchParams,
  deserializeBuildIds,
  encodeBuildToSearchParams,
  serializeBuildIds,
} from '@/src/features/pc-builder/urlEncoding';
import { useInquiryList } from '@/src/hooks/useInquiryList';
import type { AnyPcPart, PCBuild, PcPartCategory, PresetBuild } from '@/src/types';
import { PC_CATEGORY_META, toPersianDigits } from '@/src/utils/format';

const BUILD_STORAGE_KEY = 'easy1_pc_build_v1';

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
    shortTitleFa: 'نمای ۳ بعدی',
  },
];

export function PCBuilderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeStep, setActiveStep] = useState<WizardStepId>('cpu');
  const [searchTerm, setSearchTerm] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [hideIncompatible, setHideIncompatible] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [addedToInquiry, setAddedToInquiry] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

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
    setSearchTerm('');
    setBrandFilter('');
  }, [activeStep]);

  const evaluation = useMemo(() => evaluateBuildCompatibility(build), [build]);
  const is3DStep = activeStep === 'preview3d';
  const activeCategory: PcPartCategory = is3DStep ? 'cpu' : activeStep;
  const activeMeta =
    PC_CATEGORY_META.find((item) => item.key === activeCategory) ?? PC_CATEGORY_META[0];
  const categoryParts: AnyPcPart[] = ALL_PC_PARTS[activeCategory];

  const availableBrands = useMemo(() => {
    const brands = new Set(categoryParts.map((part) => part.brand));
    return Array.from(brands);
  }, [categoryParts]);

  const partsWithCompatibility = useMemo(() => {
    if (is3DStep) return [];
    const q = searchTerm.trim().toLowerCase();
    return categoryParts
      .filter((part) => {
        if (brandFilter && part.brand !== brandFilter) return false;
        if (q) {
          const text = `${part.titleFa} ${part.name} ${part.brand} ${part.shortSpecFa}`.toLowerCase();
          if (!text.includes(q)) return false;
        }
        return true;
      })
      .map((part) => ({
        part,
        compatibility: checkPartCompatibility(activeCategory, part, build),
      }))
      .filter((entry) => (hideIncompatible ? entry.compatibility.compatible : true))
      .sort((a, b) => Number(b.compatibility.compatible) - Number(a.compatibility.compatible));
  }, [is3DStep, categoryParts, activeCategory, build, searchTerm, brandFilter, hideIncompatible]);

  const activeStepIndex = WIZARD_STEPS.findIndex((s) => s.id === activeStep);
  const prevStepNode = activeStepIndex > 0 ? WIZARD_STEPS[activeStepIndex - 1] : null;
  const nextStepNode =
    activeStepIndex < WIZARD_STEPS.length - 1 ? WIZARD_STEPS[activeStepIndex + 1] : null;

  const isStepCompleted = (stepId: WizardStepId): boolean => {
    if (stepId === 'preview3d') {
      return evaluation.completedSteps === 8;
    }
    if (stepId === 'storage') {
      return build.storage.length > 0;
    }
    return Boolean(build[stepId]);
  };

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

    // Advance automatically to next connected step (for single-select steps 1..8)
    if (activeCategory !== 'storage' && nextStepNode) {
      setActiveStep(nextStepNode.id);
    }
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

  const handleApplyPreset = (preset: PresetBuild) => {
    setBuild(resolvePresetToBuild(preset));
    setActiveStep('preview3d');
  };

  const handleResetBuild = () => {
    setBuild(EMPTY_PC_BUILD);
    setActiveStep('cpu');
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

  const isPartSelected = (part: AnyPcPart): { selected: boolean; count: number } => {
    if (part.category === 'storage') {
      const count = build.storage.filter((d) => d.id === part.id).length;
      return { selected: count > 0, count };
    }
    const current = build[part.category];
    return { selected: current?.id === part.id, count: current?.id === part.id ? 1 : 0 };
  };

  return (
    <>
      <Helmet>
        <title>اسمبل آنلاین کیس و نمای سه‌بعدی | easy1</title>
        <meta
          name="description"
          content="اسمبل مرحله‌به‌مرحله کیس در easy1 به ترتیب قطعات اصلی با بررسی هوشمند سازگاری و نمایش سه‌بعدی داخل کیس."
        />
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-28 lg:py-12">
        {/* Top Title + Presets */}
        <div className="space-y-6 pb-8 border-b border-line">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
                اسمبل آنلاین کیس (مرحله‌به‌مرحله)
              </h1>
              <p className="mt-2 text-sm sm:text-base text-ink-muted max-w-2xl leading-relaxed">
                از پردازنده تا پاور، قطعات را به ترتیب استاندارد کنار هم بچینید و در پایان نمای
                سه‌بعدی داخل کیس اسمبل‌شده خود را ببینید.
              </p>
            </div>
          </div>

          {/* Preset Builds */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <Sparkles className="w-4 h-4 text-accent-ink" />
              <span>پیشنهادهای آماده اسمبل (بارگذاری مستقیم در نمای سه‌بعدی با امکان ویرایش)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {PRESET_BUILDS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="text-right rounded-2xl border border-line bg-surface p-4 hover:border-accent hover:bg-accent-subtle/20 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <p className="text-[11px] font-semibold text-accent-ink">
                    {preset.useCaseLabelFa}
                  </p>
                  <p className="mt-1 text-sm font-bold text-ink">{preset.titleFa}</p>
                  <p className="mt-1 text-xs text-ink-muted line-clamp-1">{preset.subtitleFa}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Connected Step-by-Step Progress Track */}
        <div className="mt-7 overflow-x-auto pb-3">
          <nav
            aria-label="مسیر مراحل اسمبل کیس"
            className="min-w-[820px] rounded-2xl border border-line bg-surface px-4 py-4 shadow-soft"
          >
            <ol className="flex items-start justify-between">
              {WIZARD_STEPS.map((step, index) => {
                const isActive = activeStep === step.id;
                const filled = isStepCompleted(step.id);
                const prevFilled = index > 0 && isStepCompleted(WIZARD_STEPS[index - 1].id);
                const isLast = index === WIZARD_STEPS.length - 1;

                return (
                  <li key={step.id} className="flex-1 flex items-start">
                    <div className="flex flex-col items-center w-full relative">
                      {/* Connecting Line */}
                      {!isLast && (
                        <div
                          aria-hidden="true"
                          className={`absolute top-4 right-1/2 w-full h-0.5 transition-colors duration-200 ${
                            filled ? 'bg-accent' : 'bg-line'
                          }`}
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveStep(step.id)}
                        aria-current={isActive ? 'step' : undefined}
                        className="relative z-10 flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none"
                      >
                        <span
                          className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold tabular-nums border-2 transition-all ${
                            isActive
                              ? 'bg-accent text-on-accent border-accent ring-4 ring-accent/20 scale-105'
                              : filled
                              ? 'bg-accent-subtle text-accent-ink border-accent'
                              : prevFilled
                              ? 'bg-surface text-ink border-accent/60 group-hover:border-accent'
                              : 'bg-surface text-ink-muted border-line group-hover:border-line-strong'
                          }`}
                        >
                          {step.id === 'preview3d' ? (
                            <Box className="w-4 h-4" />
                          ) : filled && !isActive ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            toPersianDigits(step.stepNumber)
                          )}
                        </span>

                        <span
                          className={`text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                            isActive
                              ? 'text-ink font-bold'
                              : filled
                              ? 'text-ink'
                              : 'text-ink-muted group-hover:text-ink'
                          }`}
                        >
                          {step.shortTitleFa}
                        </span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        {/* Main Workspace: Active Step OR 3D Case Interior + Sticky Summary Sidebar */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            {is3DStep ? (
              <div className="space-y-5">
                <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-accent-ink tabular-nums">
                      مرحله ۹ از ۹ · پیش‌نمایش نهایی
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-ink">
                      نمای سه‌بعدی داخل کیس اسمبل‌شده شما
                    </h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      تمام قطعات انتخابی شما به‌صورت واقعی داخل کیس چیده شده‌اند. می‌توانید زاویه
                      دید را بچرخانید، شیشه را باز کنید یا نمای تفکیک‌شده را ببینید.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActiveStep('psu')}
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>مرحله قبل</span>
                    </Button>
                    <Button
                      size="sm"
                      disabled={evaluation.completedSteps === 0}
                      onClick={handleInquireBuild}
                    >
                      استعلام قیمت
                    </Button>
                  </div>
                </Card>

                <CaseInterior3D build={build} />
              </div>
            ) : (
              <>
                <Card padding="md" className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-accent-ink tabular-nums">
                        مرحله {toPersianDigits(activeMeta.stepNumber)} از {toPersianDigits(9)}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-ink">{activeMeta.titleFa}</h2>
                      <p className="mt-1 text-sm text-ink-muted">{activeMeta.descriptionFa}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {prevStepNode && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setActiveStep(prevStepNode.id)}
                        >
                          <ArrowRight className="w-4 h-4" />
                          <span>قبلی</span>
                        </Button>
                      )}
                      {nextStepNode && (
                        <Button
                          size="sm"
                          variant={activeCategory === 'storage' && build.storage.length > 0 ? 'primary' : 'outline'}
                          onClick={() => setActiveStep(nextStepNode.id)}
                        >
                          <span>
                            {activeCategory === 'storage' && build.storage.length > 0
                              ? 'تأیید و مرحله بعد'
                              : nextStepNode.id === 'preview3d'
                              ? 'نمای ۳ بعدی'
                              : 'بعدی'}
                          </span>
                          <ArrowLeft className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Search + Filters */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-ink-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder={`جستجو در ${activeMeta.shortTitleFa}...`}
                        className="w-full h-10 pr-9 pl-3 rounded-xl bg-surface-muted border border-line text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                    </div>

                    <select
                      aria-label="فیلتر برند"
                      value={brandFilter}
                      onChange={(e) => setBrandFilter(e.target.value)}
                      className="h-10 px-3 rounded-xl bg-surface-muted border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      <option value="">همه برندها</option>
                      {availableBrands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setHideIncompatible((prev) => !prev)}
                      className={`h-10 px-3.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        hideIncompatible
                          ? 'bg-accent-subtle text-accent-ink border-accent/40'
                          : 'bg-surface-muted text-ink-muted border-line hover:text-ink'
                      }`}
                    >
                      {hideIncompatible ? 'فقط قطعات سازگار' : 'نمایش همه قطعات'}
                    </button>
                  </div>
                </Card>

                {/* Parts List */}
                {partsWithCompatibility.length === 0 ? (
                  <Card className="p-8 text-center space-y-3">
                    <p className="text-base font-bold text-ink">قطعه ای با این فیلتر یافت نشد</p>
                    <p className="text-sm text-ink-muted">
                      عبارت جستجو را تغییر دهید یا فیلتر «فقط قطعات سازگار» را غیرفعال کنید تا دلیل
                      عدم سازگاری قطعات دیگر را ببینید.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSearchTerm('');
                        setBrandFilter('');
                        setHideIncompatible(false);
                      }}
                    >
                      نمایش تمام قطعات این مرحله
                    </Button>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {partsWithCompatibility.map(({ part, compatibility }) => {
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
                        />
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Desktop Sticky Summary Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <Card padding="md">
              <h2 className="text-base font-bold text-ink mb-4">خلاصه سیستم انتخابی</h2>
              <BuildSummaryPanel
                build={build}
                evaluation={evaluation}
                activeStep={activeStep}
                copiedShareLink={copiedShareLink}
                addedToInquiry={addedToInquiry}
                onSelectCategory={(cat) => setActiveStep(cat)}
                onOpen3DPreview={() => setActiveStep('preview3d')}
                onRemoveSlot={handleRemoveSlot}
                onResetBuild={handleResetBuild}
                onShareUrl={handleShareUrl}
                onAddToInquiryList={handleAddToInquiryList}
                onInquireBuild={handleInquireBuild}
              />
            </Card>
          </aside>
        </div>
      </div>

      {/* Mobile Compact Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md px-4 py-2.5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="flex items-center gap-2.5 min-w-0 text-right cursor-pointer"
          >
            {evaluation.status === 'incompatible' ? (
              <AlertTriangle className="w-5 h-5 text-danger shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink truncate tabular-nums">
                {toPersianDigits(evaluation.completedSteps)} از {toPersianDigits(8)} قطعه ·{' '}
                {toPersianDigits(evaluation.power.recommendedMinimumW)} وات
              </p>
              <p className="text-[11px] text-ink-muted truncate">
                {evaluation.status === 'incompatible'
                  ? 'دارای تداخل سازگاری — لمس برای بررسی'
                  : 'مشاهده جزئیات و نمای سه‌بعدی'}
              </p>
            </div>
            <ChevronUp className="w-4 h-4 text-ink-muted shrink-0" />
          </button>

          <Button
            size="sm"
            disabled={evaluation.completedSteps === 0}
            onClick={handleInquireBuild}
          >
            استعلام قیمت
          </Button>
        </div>
      </div>

      {/* Mobile Bottom Sheet Drawer */}
      {mobileSheetOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-ink/45 backdrop-blur-xs"
            onClick={() => setMobileSheetOpen(false)}
          />
          <div className="relative z-10 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-surface border-t border-line p-5 shadow-card">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-line">
              <h2 className="text-base font-bold text-ink">خلاصه سیستم و سازگاری</h2>
              <button
                type="button"
                aria-label="بستن خلاصه سیستم"
                onClick={() => setMobileSheetOpen(false)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-ink-muted hover:text-ink hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <BuildSummaryPanel
              build={build}
              evaluation={evaluation}
              activeStep={activeStep}
              copiedShareLink={copiedShareLink}
              addedToInquiry={addedToInquiry}
              onSelectCategory={(cat) => {
                setActiveStep(cat);
                setMobileSheetOpen(false);
              }}
              onOpen3DPreview={() => {
                setActiveStep('preview3d');
                setMobileSheetOpen(false);
              }}
              onRemoveSlot={handleRemoveSlot}
              onResetBuild={handleResetBuild}
              onShareUrl={handleShareUrl}
              onAddToInquiryList={handleAddToInquiryList}
              onInquireBuild={handleInquireBuild}
            />
          </div>
        </div>
      )}
    </>
  );
}
