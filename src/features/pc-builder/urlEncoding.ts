import {
  CASE_PARTS,
  COOLER_PARTS,
  CPU_PARTS,
  GPU_PARTS,
  MOTHERBOARD_PARTS,
  PSU_PARTS,
  RAM_PARTS,
  STORAGE_PARTS,
} from '@/src/data/pcParts';
import type { PCBuild } from '@/src/types';
import { EMPTY_PC_BUILD } from './compatibility';

export function encodeBuildToSearchParams(build: PCBuild): URLSearchParams {
  const params = new URLSearchParams();
  if (build.cpu) params.set('cpu', build.cpu.id);
  if (build.motherboard) params.set('mb', build.motherboard.id);
  if (build.ram) params.set('ram', build.ram.id);
  if (build.gpu) params.set('gpu', build.gpu.id);
  if (build.storage.length > 0) {
    params.set('storage', build.storage.map((d) => d.id).join(','));
  }
  if (build.psu) params.set('psu', build.psu.id);
  if (build.case) params.set('case', build.case.id);
  if (build.cooler) params.set('cooler', build.cooler.id);
  return params;
}

export function decodeBuildFromSearchParams(params: URLSearchParams): PCBuild | null {
  const keys = ['cpu', 'mb', 'ram', 'gpu', 'storage', 'psu', 'case', 'cooler'];
  const hasAny = keys.some((k) => params.has(k));
  if (!hasAny) {
    return null;
  }

  const storageIds = (params.get('storage') ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  return {
    cpu: CPU_PARTS.find((p) => p.id === params.get('cpu')) ?? null,
    motherboard: MOTHERBOARD_PARTS.find((p) => p.id === params.get('mb')) ?? null,
    ram: RAM_PARTS.find((p) => p.id === params.get('ram')) ?? null,
    gpu: GPU_PARTS.find((p) => p.id === params.get('gpu')) ?? null,
    storage: storageIds
      .map((id) => STORAGE_PARTS.find((p) => p.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    psu: PSU_PARTS.find((p) => p.id === params.get('psu')) ?? null,
    case: CASE_PARTS.find((p) => p.id === params.get('case')) ?? null,
    cooler: COOLER_PARTS.find((p) => p.id === params.get('cooler')) ?? null,
  };
}

export function serializeBuildIds(build: PCBuild): string {
  return JSON.stringify({
    cpu: build.cpu?.id ?? null,
    mb: build.motherboard?.id ?? null,
    ram: build.ram?.id ?? null,
    gpu: build.gpu?.id ?? null,
    storage: build.storage.map((s) => s.id),
    psu: build.psu?.id ?? null,
    case: build.case?.id ?? null,
    cooler: build.cooler?.id ?? null,
  });
}

export function deserializeBuildIds(raw: string): PCBuild {
  try {
    const parsed = JSON.parse(raw) as {
      cpu?: string | null;
      mb?: string | null;
      ram?: string | null;
      gpu?: string | null;
      storage?: string[];
      psu?: string | null;
      case?: string | null;
      cooler?: string | null;
    };
    return {
      cpu: CPU_PARTS.find((p) => p.id === parsed.cpu) ?? null,
      motherboard: MOTHERBOARD_PARTS.find((p) => p.id === parsed.mb) ?? null,
      ram: RAM_PARTS.find((p) => p.id === parsed.ram) ?? null,
      gpu: GPU_PARTS.find((p) => p.id === parsed.gpu) ?? null,
      storage: (parsed.storage ?? [])
        .map((id) => STORAGE_PARTS.find((p) => p.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
      psu: PSU_PARTS.find((p) => p.id === parsed.psu) ?? null,
      case: CASE_PARTS.find((p) => p.id === parsed.case) ?? null,
      cooler: COOLER_PARTS.find((p) => p.id === parsed.cooler) ?? null,
    };
  } catch {
    return EMPTY_PC_BUILD;
  }
}
