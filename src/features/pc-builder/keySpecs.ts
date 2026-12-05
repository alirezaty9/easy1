import type { AnyPcPart, CoolerPart, PsuPart, StoragePart } from '@/src/types';
import { formatNumber } from '@/src/utils/format';

/** One big figure on a part card: the number with its unit, and a short name under it. */
export interface KeySpec {
  value: string;
  label: string;
}

const GB_PER_TB = 1000;

const MODULAR_FA: Record<PsuPart['modular'], string> = {
  'Full Modular': 'کامل',
  'Semi Modular': 'نیمه',
  'Non-Modular': 'ثابت',
};

const COOLER_TYPE_FA: Record<CoolerPart['coolerType'], string> = {
  air: 'بادی',
  liquid: 'آبی',
};

const STORAGE_INTERFACE_SHORT: Record<StoragePart['interfaceType'], string> = {
  'NVMe PCIe 4.0': 'NVMe',
  'SATA III': 'SATA',
};

const withUnit = (value: number, unit: string) => `${formatNumber(value)} ${unit}`;

function capacityLabel(gb: number): string {
  return gb >= GB_PER_TB ? withUnit(gb / GB_PER_TB, 'TB') : withUnit(gb, 'GB');
}

function coolerTypeLabel(part: CoolerPart): string {
  const type = COOLER_TYPE_FA[part.coolerType];
  return part.radiatorSizeMm ? `${type} ${formatNumber(part.radiatorSizeMm)}` : type;
}

/** The three numbers that matter most when comparing parts of one category side by side. */
export function partKeySpecs(part: AnyPcPart): KeySpec[] {
  switch (part.category) {
    case 'cpu':
      return [
        { value: `${formatNumber(part.cores)}/${formatNumber(part.threads)}`, label: 'هسته / رشته' },
        { value: part.boostClockGhz.replace('گیگاهرتز', 'GHz'), label: 'فرکانس بوست' },
        { value: withUnit(part.tdpW, 'W'), label: 'مصرف' },
      ];
    case 'motherboard':
      return [
        { value: part.chipset.split(' ').pop() ?? part.chipset, label: 'چیپست' },
        { value: part.formFactor, label: 'سایز برد' },
        { value: part.ramType, label: 'نوع رم' },
      ];
    case 'ram':
      return [
        { value: withUnit(part.capacityGb, 'GB'), label: 'ظرفیت' },
        { value: withUnit(part.speedMhz, 'MHz'), label: 'سرعت' },
        { value: `CL${formatNumber(part.clLatency)}`, label: 'تأخیر' },
      ];
    case 'gpu':
      return [
        { value: withUnit(part.vramGb, 'GB'), label: 'حافظه' },
        { value: withUnit(part.lengthMm, 'mm'), label: 'طول کارت' },
        { value: withUnit(part.recommendedPsuW, 'W'), label: 'پاور لازم' },
      ];
    case 'storage':
      return [
        { value: capacityLabel(part.capacityGb), label: 'ظرفیت' },
        { value: withUnit(part.readSpeedMbps, 'MB/s'), label: 'سرعت خواندن' },
        { value: STORAGE_INTERFACE_SHORT[part.interfaceType], label: 'رابط' },
      ];
    case 'psu':
      return [
        { value: withUnit(part.wattage, 'W'), label: 'توان' },
        { value: part.efficiency.replace('80+ ', ''), label: 'گواهی ۸۰ پلاس' },
        { value: MODULAR_FA[part.modular], label: 'ماژولار' },
      ];
    case 'case':
      return [
        { value: formatNumber(part.includedFans), label: 'فن همراه' },
        { value: withUnit(part.maxGpuLengthMm, 'mm'), label: 'طول مجاز گرافیک' },
        { value: withUnit(part.maxCoolerHeightMm, 'mm'), label: 'ارتفاع مجاز فن CPU' },
      ];
    case 'cooler':
      return [
        { value: coolerTypeLabel(part), label: 'نوع' },
        { value: withUnit(part.maxTdpSupportW, 'W'), label: 'تحمل حرارت' },
        { value: withUnit(part.heightMm, 'mm'), label: 'ارتفاع' },
      ];
  }
}
