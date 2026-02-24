import { useEffect, useState } from 'react';

export const useDebounce = <T>(
  value: T | null,
  delay = 3000,
): [T | null, (val: T | null) => void] => {
  const [debouncedValue, setDebouncedValue] = useState<T | null>(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return [debouncedValue, setDebouncedValue] as const;
};
