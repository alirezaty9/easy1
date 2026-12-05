import type {
  AnyPcPart,
  CasePart,
  CoolerPart,
  CpuPart,
  GpuPart,
  MotherboardPart,
  PCBuild,
  PcPartCategory,
  PsuPart,
  RamPart,
} from '@/src/types';
import { toPersianDigits } from '@/src/utils/format';

export interface PowerEstimate {
  partsTdpW: number;
  safetyMarginW: number;
  recommendedMinimumW: number;
  selectedPsuWattageW: number | null;
  headroomW: number | null;
  utilizationPercent: number;
  isPsuSufficient: boolean;
}

export interface PartCompatibilityCheck {
  compatible: boolean;
  reasons: string[];
}

export interface CompatibilityIssue {
  id: string;
  categories: PcPartCategory[];
  messageFa: string;
}

export interface BuildEvaluation {
  status: 'compatible' | 'incompatible' | 'incomplete';
  issues: CompatibilityIssue[];
  completedSteps: number;
  totalSteps: number;
  power: PowerEstimate;
}

export const EMPTY_PC_BUILD: PCBuild = {
  cpu: null,
  motherboard: null,
  ram: null,
  gpu: null,
  storage: [],
  psu: null,
  case: null,
  cooler: null,
};

export function calculateEstimatedWattage(build: PCBuild): PowerEstimate {
  const cpuW = build.cpu?.tdpW ?? 0;
  const mbW = build.motherboard?.tdpW ?? 0;
  const ramW = build.ram?.tdpW ?? 0;
  const gpuW = build.gpu?.tdpW ?? 0;
  const storageW = build.storage.reduce((sum, drive) => sum + drive.tdpW, 0);
  const caseW = build.case?.tdpW ?? 0;
  const coolerW = build.cooler?.tdpW ?? 0;

  const partsTdpW = cpuW + mbW + ramW + gpuW + storageW + caseW + coolerW;
  const safetyMarginW = partsTdpW > 0 ? Math.round(partsTdpW * 0.2 + 50) : 0;
  const recommendedMinimumW = partsTdpW + safetyMarginW;

  const selectedPsuWattageW = build.psu ? build.psu.wattage : null;
  const headroomW =
    selectedPsuWattageW !== null ? selectedPsuWattageW - recommendedMinimumW : null;

  const utilizationPercent =
    selectedPsuWattageW && selectedPsuWattageW > 0
      ? Math.min(100, Math.round((recommendedMinimumW / selectedPsuWattageW) * 100))
      : 0;

  const isPsuSufficient =
    selectedPsuWattageW === null ? true : selectedPsuWattageW >= recommendedMinimumW;

  return {
    partsTdpW,
    safetyMarginW,
    recommendedMinimumW,
    selectedPsuWattageW,
    headroomW,
    utilizationPercent,
    isPsuSufficient,
  };
}

function withCandidatePart(
  build: PCBuild,
  category: PcPartCategory,
  candidate: AnyPcPart
): PCBuild {
  switch (category) {
    case 'cpu':
      return { ...build, cpu: candidate as CpuPart };
    case 'motherboard':
      return { ...build, motherboard: candidate as MotherboardPart };
    case 'ram':
      return { ...build, ram: candidate as RamPart };
    case 'gpu':
      return { ...build, gpu: candidate as GpuPart };
    case 'storage':
      return { ...build, storage: [...build.storage, candidate as PCBuild['storage'][number]] };
    case 'psu':
      return { ...build, psu: candidate as PsuPart };
    case 'case':
      return { ...build, case: candidate as CasePart };
    case 'cooler':
      return { ...build, cooler: candidate as CoolerPart };
  }
}

export function checkPartCompatibility(
  category: PcPartCategory,
  candidate: AnyPcPart,
  currentBuild: PCBuild
): PartCompatibilityCheck {
  const reasons: string[] = [];

  if (category === 'cpu') {
    const cpu = candidate as CpuPart;
    if (currentBuild.motherboard && cpu.socket !== currentBuild.motherboard.socket) {
      reasons.push(
        `سوکت ${cpu.socket} با مادربرد انتخابی (${currentBuild.motherboard.socket}) سازگار نیست.`
      );
    }
    if (currentBuild.cooler && !currentBuild.cooler.supportedSockets.includes(cpu.socket)) {
      reasons.push(
        `خنک‌کننده انتخابی از سوکت ${cpu.socket} پشتیبانی نمی‌کند.`
      );
    }
  }

  if (category === 'motherboard') {
    const mb = candidate as MotherboardPart;
    if (currentBuild.cpu && mb.socket !== currentBuild.cpu.socket) {
      reasons.push(
        `سوکت ${mb.socket} با پردازنده انتخابی (${currentBuild.cpu.socket}) هم‌خوانی ندارد.`
      );
    }
    if (currentBuild.ram) {
      if (mb.ramType !== currentBuild.ram.ramType) {
        reasons.push(
          `این مادربرد از رم ${mb.ramType} پشتیبانی می‌کند، اما رم انتخابی ${currentBuild.ram.ramType} است.`
        );
      }
      if (currentBuild.ram.sticks > mb.ramSlots) {
        reasons.push(
          `تعداد اسلات رم (${toPersianDigits(mb.ramSlots)}) کمتر از ماژول‌های رم انتخابی (${toPersianDigits(currentBuild.ram.sticks)}) است.`
        );
      }
    }
    if (currentBuild.case && !currentBuild.case.supportedFormFactors.includes(mb.formFactor)) {
      reasons.push(
        `فرم‌فکتور ${mb.formFactor} در کیس انتخابی (${currentBuild.case.supportedFormFactors.join(' / ')}) جا نمی‌شود.`
      );
    }
  }

  if (category === 'ram') {
    const ram = candidate as RamPart;
    if (currentBuild.motherboard) {
      if (ram.ramType !== currentBuild.motherboard.ramType) {
        reasons.push(
          `نوع حافظه ${ram.ramType} با مادربرد (${currentBuild.motherboard.ramType}) سازگار نیست.`
        );
      }
      if (ram.sticks > currentBuild.motherboard.ramSlots) {
        reasons.push(
          `این کیت شامل ${toPersianDigits(ram.sticks)} ماژول است، اما مادربرد فقط ${toPersianDigits(currentBuild.motherboard.ramSlots)} اسلات رم دارد.`
        );
      }
    }
  }

  if (category === 'gpu') {
    const gpu = candidate as GpuPart;
    if (currentBuild.case && gpu.lengthMm > currentBuild.case.maxGpuLengthMm) {
      reasons.push(
        `طول کارت گرافیک (${toPersianDigits(gpu.lengthMm)} میلی‌متر) بیشتر از فضای مجاز کیس (${toPersianDigits(currentBuild.case.maxGpuLengthMm)} میلی‌متر) است.`
      );
    }
  }

  if (category === 'case') {
    const pcCase = candidate as CasePart;
    if (
      currentBuild.motherboard &&
      !pcCase.supportedFormFactors.includes(currentBuild.motherboard.formFactor)
    ) {
      reasons.push(
        `کیس از فرم‌فکتور ${currentBuild.motherboard.formFactor} مادربرد انتخابی پشتیبانی نمی‌کند.`
      );
    }
    if (currentBuild.gpu && currentBuild.gpu.lengthMm > pcCase.maxGpuLengthMm) {
      reasons.push(
        `فضای گرافیک این کیس (${toPersianDigits(pcCase.maxGpuLengthMm)} م‌م) برای کارت انتخابی (${toPersianDigits(currentBuild.gpu.lengthMm)} م‌م) کافی نیست.`
      );
    }
    if (currentBuild.cooler && currentBuild.cooler.heightMm > pcCase.maxCoolerHeightMm) {
      reasons.push(
        `حداکثر ارتفاع خنک‌کننده کیس (${toPersianDigits(pcCase.maxCoolerHeightMm)} م‌م) از ارتفاع خنک‌کننده انتخابی (${toPersianDigits(currentBuild.cooler.heightMm)} م‌م) کمتر است.`
      );
    }
  }

  if (category === 'cooler') {
    const cooler = candidate as CoolerPart;
    if (currentBuild.cpu && !cooler.supportedSockets.includes(currentBuild.cpu.socket)) {
      reasons.push(
        `پایه نصب خنک‌کننده با سوکت ${currentBuild.cpu.socket} پردازنده سازگار نیست.`
      );
    }
    if (currentBuild.case && cooler.heightMm > currentBuild.case.maxCoolerHeightMm) {
      reasons.push(
        `ارتفاع خنک‌کننده (${toPersianDigits(cooler.heightMm)} میلی‌متر) از سقف مجاز کیس (${toPersianDigits(currentBuild.case.maxCoolerHeightMm)} میلی‌متر) بیشتر است.`
      );
    }
  }

  if (category === 'psu') {
    const psu = candidate as PsuPart;
    const hypothetical = withCandidatePart(currentBuild, 'psu', psu);
    const estimate = calculateEstimatedWattage(hypothetical);
    if (psu.wattage < estimate.recommendedMinimumW) {
      reasons.push(
        `توان ${toPersianDigits(psu.wattage)} وات برای مصرف تخمینی با حاشیه اطمینان (${toPersianDigits(estimate.recommendedMinimumW)} وات) کافی نیست.`
      );
    }
  } else if (currentBuild.psu) {
    const hypothetical = withCandidatePart(currentBuild, category, candidate);
    const estimate = calculateEstimatedWattage(hypothetical);
    if (currentBuild.psu.wattage < estimate.recommendedMinimumW) {
      reasons.push(
        `با انتخاب این قطعه، توان مورد نیاز به ${toPersianDigits(estimate.recommendedMinimumW)} وات می‌رسد که از پاور فعلی (${toPersianDigits(currentBuild.psu.wattage)} وات) بیشتر است.`
      );
    }
  }

  return {
    compatible: reasons.length === 0,
    reasons,
  };
}

export function evaluateBuildCompatibility(build: PCBuild): BuildEvaluation {
  const issues: CompatibilityIssue[] = [];

  if (build.cpu && build.motherboard && build.cpu.socket !== build.motherboard.socket) {
    issues.push({
      id: 'cpu-mb-socket',
      categories: ['cpu', 'motherboard'],
      messageFa: `سوکت پردازنده (${build.cpu.socket}) با سوکت مادربرد (${build.motherboard.socket}) یکسان نیست.`,
    });
  }

  if (build.ram && build.motherboard) {
    if (build.ram.ramType !== build.motherboard.ramType) {
      issues.push({
        id: 'ram-mb-type',
        categories: ['ram', 'motherboard'],
        messageFa: `نسل رم (${build.ram.ramType}) با مادربرد (${build.motherboard.ramType}) مطابقت ندارد.`,
      });
    }
    if (build.ram.sticks > build.motherboard.ramSlots) {
      issues.push({
        id: 'ram-mb-slots',
        categories: ['ram', 'motherboard'],
        messageFa: `تعداد ماژول رم (${toPersianDigits(build.ram.sticks)}) بیشتر از تعداد اسلات مادربرد (${toPersianDigits(build.motherboard.ramSlots)}) است.`,
      });
    }
  }

  if (
    build.motherboard &&
    build.case &&
    !build.case.supportedFormFactors.includes(build.motherboard.formFactor)
  ) {
    issues.push({
      id: 'mb-case-formfactor',
      categories: ['motherboard', 'case'],
      messageFa: `فرم‌فکتور مادربرد (${build.motherboard.formFactor}) توسط کیس انتخابی پشتیبانی نمی‌شود.`,
    });
  }

  if (build.gpu && build.case && build.gpu.lengthMm > build.case.maxGpuLengthMm) {
    issues.push({
      id: 'gpu-case-length',
      categories: ['gpu', 'case'],
      messageFa: `طول کارت گرافیک (${toPersianDigits(build.gpu.lengthMm)} م‌م) بیشتر از فضای کیس (${toPersianDigits(build.case.maxGpuLengthMm)} م‌م) است.`,
    });
  }

  if (build.cooler && build.cpu && !build.cooler.supportedSockets.includes(build.cpu.socket)) {
    issues.push({
      id: 'cooler-cpu-socket',
      categories: ['cooler', 'cpu'],
      messageFa: `خنک‌کننده انتخابی از سوکت ${build.cpu.socket} پشتیبانی نمی‌کند.`,
    });
  }

  if (build.cooler && build.case && build.cooler.heightMm > build.case.maxCoolerHeightMm) {
    issues.push({
      id: 'cooler-case-height',
      categories: ['cooler', 'case'],
      messageFa: `ارتفاع خنک‌کننده (${toPersianDigits(build.cooler.heightMm)} م‌م) از سقف مجاز کیس (${toPersianDigits(build.case.maxCoolerHeightMm)} م‌م) بیشتر است.`,
    });
  }

  const power = calculateEstimatedWattage(build);
  if (build.psu && !power.isPsuSufficient) {
    issues.push({
      id: 'psu-wattage',
      categories: ['psu'],
      messageFa: `توان پاور انتخابی (${toPersianDigits(build.psu.wattage)} وات) کمتر از توان پیشنهادی سیستم (${toPersianDigits(power.recommendedMinimumW)} وات) است.`,
    });
  }

  const completedSteps = [
    build.cpu,
    build.motherboard,
    build.ram,
    build.gpu,
    build.storage.length > 0 ? build.storage : null,
    build.psu,
    build.case,
    build.cooler,
  ].filter(Boolean).length;

  let status: BuildEvaluation['status'] = 'incomplete';
  if (issues.length > 0) {
    status = 'incompatible';
  } else if (completedSteps === 8) {
    status = 'compatible';
  }

  return {
    status,
    issues,
    completedSteps,
    totalSteps: 8,
    power,
  };
}
