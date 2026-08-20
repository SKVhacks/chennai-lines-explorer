import { useEffect, useState } from "react";
import { istNowMinutes, isSunday } from "@/lib/metro/engine";

/**
 * Ticking IST clock in minutes-from-midnight. When `overrideMin` is provided the
 * clock freezes at that time so users can preview train movement at any hour.
 */
export function useMetroClock(smooth: boolean, overrideMin: number | null) {
  const [nowMin, setNowMin] = useState(() => istNowMinutes());
  const [sunday, setSunday] = useState(() => isSunday());
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (overrideMin !== null) return;
    const tick = () => {
      setNowMin(istNowMinutes());
      setSunday(isSunday());
    };
    tick();
    const id = window.setInterval(tick, smooth ? 250 : 1000);
    return () => window.clearInterval(id);
  }, [smooth, overrideMin]);

  return { nowMin: overrideMin ?? nowMin, sunday, isLive: overrideMin === null, mounted };
}
