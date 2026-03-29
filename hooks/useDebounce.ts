"use client";

import { useEffect } from "react";

/**
 * Fires `callback` with the latest `value` after `delay` ms have passed
 * without value changing. Used to debounce the search input.
 */
export function useDebounce<T>(
  value: T,
  delay: number,
  callback: (value: T) => void
): void {
  useEffect(() => {
    const timer = setTimeout(() => callback(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay, callback]);
}
