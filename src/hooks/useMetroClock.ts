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

    // Smooth mode drives the clock off requestAnimationFrame so train markers
    // move every frame instead of jumping on a fixed interval.
    if (smooth) {
      let raf = 0;
      let last = 0;
      // ~25 updates/second is visually smooth for train movement but leaves the
      // main thread free for map zoom/pan animations.
      const MIN_GAP_MS = 40;
      const frame = (time: number) => {
        if (time - last >= MIN_GAP_MS) {
          last = time;
          setNowMin(istNowMinutes());
          setSunday(isSunday());
        }
        raf = window.requestAnimationFrame(frame);
      };
      raf = window.requestAnimationFrame(frame);
      return () => window.cancelAnimationFrame(raf);
    }

    const tick = () => {
      setNowMin(istNowMinutes());
      setSunday(isSunday());
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [smooth, overrideMin]);


  return { nowMin: overrideMin ?? nowMin, sunday, isLive: overrideMin === null, mounted };
}
