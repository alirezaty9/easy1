import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { InquiryItem, Laptop, PCBuild } from '@/src/types';

const STORAGE_KEY = 'easy1_inquiry_list';

interface InquiryContextValue {
  items: InquiryItem[];
  addLaptop: (laptop: Laptop) => void;
  addPcBuild: (build: PCBuild, estimatedWattageW: number, titleFa?: string) => void;
  removeItem: (id: string) => void;
  clearList: () => void;
  hasLaptop: (laptopId: string) => boolean;
}

const InquiryContext = createContext<InquiryContextValue | null>(null);

export function InquiryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<InquiryItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as InquiryItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addLaptop = useCallback((laptop: Laptop) => {
    setItems((prev) => {
      const alreadyExists = prev.some(
        (item) => item.kind === 'laptop' && item.laptop.id === laptop.id
      );
      if (alreadyExists) return prev;
      return [
        {
          id: `inq-lap-${laptop.id}`,
          kind: 'laptop',
          addedAt: new Date().toISOString(),
          laptop,
        },
        ...prev,
      ];
    });
  }, []);

  const addPcBuild = useCallback(
    (build: PCBuild, estimatedWattageW: number, titleFa = 'سیستم اسمبل‌شده سفارشی') => {
      setItems((prev) => [
        {
          id: `inq-pc-${Date.now()}`,
          kind: 'pc-build',
          addedAt: new Date().toISOString(),
          titleFa,
          build,
          estimatedWattageW,
        },
        ...prev,
      ]);
    },
    []
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearList = useCallback(() => {
    setItems([]);
  }, []);

  const hasLaptop = useCallback(
    (laptopId: string) =>
      items.some((item) => item.kind === 'laptop' && item.laptop.id === laptopId),
    [items]
  );

  return (
    <InquiryContext.Provider
      value={{ items, addLaptop, addPcBuild, removeItem, clearList, hasLaptop }}
    >
      {children}
    </InquiryContext.Provider>
  );
}

export function useInquiryList(): InquiryContextValue {
  const ctx = useContext(InquiryContext);
  if (!ctx) {
    throw new Error('useInquiryList must be used within InquiryProvider');
  }
  return ctx;
}
