"use client";

import { useEffect, useState } from "react";

/** Current time, refreshed on an interval. `null` during SSR/first paint to avoid hydration mismatch. */
export function useNow(intervalMs = 30_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
