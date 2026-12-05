export type LaptopBrand = 'Asus' | 'Lenovo' | 'HP' | 'Dell' | 'MSI' | 'Apple' | 'Acer';

export type LaptopUseCase = 'gaming' | 'office' | 'student' | 'design';

export type CpuFamily = 'Intel Core i5' | 'Intel Core i7' | 'Intel Core i9' | 'Intel Core Ultra' | 'AMD Ryzen 7' | 'Apple M3' | 'Apple M4';

export type GpuTier = 'integrated' | 'entry' | 'mid' | 'flagship';

export type StorageType = 'NVMe SSD' | 'Unified SSD';

export interface LaptopSpecItem {
  label: string;
  value: string;
}

export interface Laptop {
  id: string;
  slug: string;
  brand: LaptopBrand;
  titleFa: string;
  modelName: string;
  taglineFa: string;
  useCase: LaptopUseCase;
  cpu: string;
  cpuFamily: CpuFamily;
  ramGb: number;
  ramType: string;
  storageGb: number;
  storageType: StorageType;
  screenSizeInch: number;
  displaySpec: string;
  refreshRateHz: number;
  gpu: string;
  gpuTier: GpuTier;
  weightKg: number;
  batteryWh: number;
  ports: string[];
  os: string;
  warrantyFa: string;
  highlights: string[];
  images: string[];
  isFeatured: boolean;
  isNew: boolean;
  popularityScore: number;
  releaseOrder: number;
}

export type CpuSocket = 'LGA1700' | 'AM5';
export type RamType = 'DDR4' | 'DDR5';
export type FormFactor = 'ATX' | 'mATX' | 'ITX';

export type PcPartCategory =
  | 'cpu'
  | 'motherboard'
  | 'ram'
  | 'gpu'
  | 'storage'
  | 'psu'
  | 'case'
  | 'cooler';

export interface BasePart {
  id: string;
  category: PcPartCategory;
  brand: string;
  name: string;
  titleFa: string;
  shortSpecFa: string;
  tdpW: number;
}

export interface CpuPart extends BasePart {
  category: 'cpu';
  socket: CpuSocket;
  cores: number;
  threads: number;
  boostClockGhz: string;
  hasIntegratedGpu: boolean;
}

export interface MotherboardPart extends BasePart {
  category: 'motherboard';
  socket: CpuSocket;
  chipset: string;
  formFactor: FormFactor;
  ramType: RamType;
  ramSlots: 2 | 4;
  maxRamGb: number;
  m2Slots: number;
  wifiIncluded: boolean;
}

export interface RamPart extends BasePart {
  category: 'ram';
  ramType: RamType;
  capacityGb: number;
  sticks: 1 | 2 | 4;
  speedMhz: number;
  clLatency: number;
}

export interface GpuPart extends BasePart {
  category: 'gpu';
  chipsetBrand: 'NVIDIA' | 'AMD';
  vramGb: number;
  lengthMm: number;
  slotsWidth: number;
  recommendedPsuW: number;
}

export interface StoragePart extends BasePart {
  category: 'storage';
  capacityGb: number;
  interfaceType: 'NVMe PCIe 4.0' | 'SATA III';
  formFactor: 'M.2 2280' | '2.5 inch' | '3.5 inch';
  readSpeedMbps: number;
}

export interface PsuPart extends BasePart {
  category: 'psu';
  wattage: number;
  efficiency: '80+ Bronze' | '80+ Gold' | '80+ Platinum';
  modular: 'Full Modular' | 'Semi Modular' | 'Non-Modular';
  formFactor: 'ATX';
}

export interface CasePart extends BasePart {
  category: 'case';
  supportedFormFactors: FormFactor[];
  maxGpuLengthMm: number;
  maxCoolerHeightMm: number;
  includedFans: number;
  panelType: string;
}

export interface CoolerPart extends BasePart {
  category: 'cooler';
  coolerType: 'air' | 'liquid';
  supportedSockets: CpuSocket[];
  heightMm: number;
  radiatorSizeMm?: 240 | 360;
  maxTdpSupportW: number;
}

export type AnyPcPart =
  | CpuPart
  | MotherboardPart
  | RamPart
  | GpuPart
  | StoragePart
  | PsuPart
  | CasePart
  | CoolerPart;

export interface PCBuild {
  cpu: CpuPart | null;
  motherboard: MotherboardPart | null;
  ram: RamPart | null;
  gpu: GpuPart | null;
  storage: StoragePart[];
  psu: PsuPart | null;
  case: CasePart | null;
  cooler: CoolerPart | null;
}

export interface PresetBuild {
  id: string;
  titleFa: string;
  subtitleFa: string;
  useCaseLabelFa: string;
  partIds: {
    cpu: string;
    motherboard: string;
    ram: string;
    gpu: string;
    storage: string[];
    psu: string;
    case: string;
    cooler: string;
  };
}

export type InquiryItem =
  | {
      id: string;
      kind: 'laptop';
      addedAt: string;
      laptop: Laptop;
    }
  | {
      id: string;
      kind: 'pc-build';
      addedAt: string;
      titleFa: string;
      build: PCBuild;
      estimatedWattageW: number;
    };

export interface InquiryFormPayload {
  name: string;
  phone: string;
  note: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
