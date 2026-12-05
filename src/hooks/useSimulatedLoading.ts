import { useEffect, useState } from 'react';

export function useSimulatedLoading(triggerKey: string, delayMs = 220): boolean {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [triggerKey, delayMs]);

  return isLoading;
}
