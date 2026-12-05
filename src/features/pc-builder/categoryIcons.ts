import { CircuitBoard, Cpu, Fan, Gpu, HardDrive, MemoryStick, PlugZap, Server, type LucideIcon } from 'lucide-react';
import type { PcPartCategory } from '@/src/types';

/** One icon per part category, shared by the step track and the build summary. */
export const PC_CATEGORY_ICONS: Record<PcPartCategory, LucideIcon> = {
  motherboard: CircuitBoard,
  cpu: Cpu,
  ram: MemoryStick,
  gpu: Gpu,
  storage: HardDrive,
  cooler: Fan,
  case: Server,
  psu: PlugZap,
};
