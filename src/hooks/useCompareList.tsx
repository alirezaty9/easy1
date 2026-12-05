import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { LAPTOPS } from '@/src/data/laptops';
import type { Laptop } from '@/src/types';

const STORAGE_KEY = 'easy1_compare_list';
export const MAX_COMPARE_ITEMS = 4;

interface CompareContextValue {
  compareIds: string[];
  compareLaptops: Laptop[];
  toggleCompare: (laptopId: string) => void;
  addToCompare: (laptopId: string) => void;
  removeFromCompare: (laptopId: string) => void;
  clearCompare: () => void;
  isInCompare: (laptopId: string) => boolean;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as string[];
      return Array.isArray(parsed)
        ? parsed.filter((id) => LAPTOPS.some((l) => l.id === id)).slice(0, MAX_COMPARE_ITEMS)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore storage errors
    }
  }, [compareIds]);

  const addToCompare = useCallback((laptopId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(laptopId)) return prev;
      if (prev.length >= MAX_COMPARE_ITEMS) {
        return [...prev.slice(1), laptopId];
      }
      return [...prev, laptopId];
    });
  }, []);

  const removeFromCompare = useCallback((laptopId: string) => {
    setCompareIds((prev) => prev.filter((id) => id !== laptopId));
  }, []);

  const toggleCompare = useCallback((laptopId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(laptopId)) {
        return prev.filter((id) => id !== laptopId);
      }
      if (prev.length >= MAX_COMPARE_ITEMS) {
        return [...prev.slice(1), laptopId];
      }
      return [...prev, laptopId];
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  const isInCompare = useCallback(
    (laptopId: string) => compareIds.includes(laptopId),
    [compareIds]
  );

  const compareLaptops = useMemo(
    () =>
      compareIds
        .map((id) => LAPTOPS.find((l) => l.id === id))
        .filter((l): l is Laptop => Boolean(l)),
    [compareIds]
  );

  return (
    <CompareContext.Provider
      value={{
        compareIds,
        compareLaptops,
        toggleCompare,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompareList(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompareList must be used within CompareProvider');
  }
  return ctx;
}
