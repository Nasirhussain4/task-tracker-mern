import { useState, useEffect } from 'react';

/**
 * useDebounce hook delays updating the value until a certain delay has elapsed.
 * Useful for debouncing search input events.
 */
export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
