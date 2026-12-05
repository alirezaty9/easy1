import type { PCBuild, PresetBuild } from '@/src/types';
import {
  CASE_PARTS,
  COOLER_PARTS,
  CPU_PARTS,
  GPU_PARTS,
  MOTHERBOARD_PARTS,
  PSU_PARTS,
  RAM_PARTS,
  STORAGE_PARTS,
} from './pcParts';

export const PRESET_BUILDS: PresetBuild[] = [
  {
    id: 'preset-office',
    titleFa: 'سیستم اداری و برنامه‌نویسی',
    subtitleFa: 'کم‌مصرف، سریع و بی‌صدا برای کارهای روزانه، کدنویسی و مالی',
    useCaseLabelFa: 'اداری و مهندسی سبک',
    partIds: {
      cpu: 'cpu-i5-14400f',
      motherboard: 'mb-asus-b760m-d4',
      ram: 'ram-corsair-16-d4',
      gpu: 'gpu-rtx-4060-dual',
      storage: ['ssd-wd-sn850x-1tb'],
      psu: 'psu-cooler-master-550',
      case: 'case-asus-ap201',
      cooler: 'cool-deepcool-ak400',
    },
  },
  {
    id: 'preset-gaming',
    titleFa: 'سیستم گیمینگ حرفه‌ای 2K',
    subtitleFa: 'چیدمان بهینه برای نرخ فریم بالا با پردازنده Ryzen 7 7800X3D',
    useCaseLabelFa: 'گیمینگ رقابتی',
    partIds: {
      cpu: 'cpu-r7-7800x3d',
      motherboard: 'mb-asus-tuf-b650-plus',
      ram: 'ram-corsair-32-d5',
      gpu: 'gpu-rtx-4070-super',
      storage: ['ssd-samsung-990-2tb'],
      psu: 'psu-corsair-rm750e',
      case: 'case-nzxt-h5-flow',
      cooler: 'cool-deepcool-ls520',
    },
  },
  {
    id: 'preset-rendering',
    titleFa: 'ایستگاه رندرینگ و تدوین سه‌بعدی',
    subtitleFa: 'حداکثر توان پردازشی برای Unreal، Blender، Premiere و هوش مصنوعی',
    useCaseLabelFa: 'رندرینگ و تولید محتوا',
    partIds: {
      cpu: 'cpu-i9-14900k',
      motherboard: 'mb-asus-z790-creator',
      ram: 'ram-gskill-64-2x32-d5',
      gpu: 'gpu-rtx-4080-super',
      storage: ['ssd-samsung-990-2tb', 'hdd-wd-blue-4tb'],
      psu: 'psu-asus-rog-1000',
      case: 'case-fractal-north',
      cooler: 'cool-arctic-lf3-360',
    },
  },
];

export function resolvePresetToBuild(preset: PresetBuild): PCBuild {
  return {
    cpu: CPU_PARTS.find((p) => p.id === preset.partIds.cpu) ?? null,
    motherboard: MOTHERBOARD_PARTS.find((p) => p.id === preset.partIds.motherboard) ?? null,
    ram: RAM_PARTS.find((p) => p.id === preset.partIds.ram) ?? null,
    gpu: GPU_PARTS.find((p) => p.id === preset.partIds.gpu) ?? null,
    storage: preset.partIds.storage
      .map((id) => STORAGE_PARTS.find((p) => p.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    psu: PSU_PARTS.find((p) => p.id === preset.partIds.psu) ?? null,
    case: CASE_PARTS.find((p) => p.id === preset.partIds.case) ?? null,
    cooler: COOLER_PARTS.find((p) => p.id === preset.partIds.cooler) ?? null,
  };
}
