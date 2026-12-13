import type { DayType } from "./calibration";
import { YELLOW_PATH, yellowPathIndex } from "./yellow";

/**
 * Operational Yellow Line (Corridor 4) service, as published by CMRL.
 * Only the opened Poonamallee Bypass - Vadapalani section is listed here; the
 * rest of the corridor stays display-only (see yellow-display.ts).
 *
 * CMRL publishes terminal first/last trains and headways only. Station-to-
 * station ride seconds are ESTIMATES from OSM track length, not CMRL data.
 */
export const YELLOW_SERVICE_SOURCE = {
  timings:
    "https://chennaimetrorail.org/wp-content/uploads/2026/11/First-and-last-train-timings_terminal_w.e.f.-24.11.2026.pdf",
  stations: "https://chennaimetrorail.org/wp-content/uploads/2026/10/Press-Release-10.10.2026-English.pdf",
  effectiveFrom: "2026-11-24",
  rideTimes: "estimated from OpenStreetMap track length",
};

/** Stations trains call at, Vadapalani -> Poonamallee Bypass (direction 0). */
export const YELLOW_SERVICE_ORDER: string[] = [
  "vadapalani",
  "porur-junction",
  "porur-bypass",
  "thelliyaragaram",
  "iyyapanthangal",
  "kattupakkam",
  "kumananchavadi",
  "karayanchavadi",
  "poonamallee-government-hospital",
  "poonamallee-bus-stand",
  "poonamallee-bypass",
];

/** Built but not opened: trains pass these without stopping. */
export const YELLOW_UNOPENED_STATIONS: string[] = [
  "saligramam",
  "virugambakkam-south",
  "alwarthirunagar",
  "valasaravakkam",
  "karambakkam",
  "alapakkam",
];

export function isUnopenedYellowStation(stationId: string): boolean {
  return YELLOW_UNOPENED_STATIONS.includes(stationId);
}

/** Track geometry between consecutive served stations. */
export const YELLOW_SERVICE_SEGMENTS: [number, number][][] = YELLOW_SERVICE_ORDER.slice(1).map(
  (id, i) => {
    const a = yellowPathIndex(YELLOW_SERVICE_ORDER[i]!);
    const b = yellowPathIndex(id);
    return YELLOW_PATH.slice(Math.min(a, b), Math.max(a, b) + 1);
  },
);

function metres(a: [number, number], b: [number, number]) {
  const dy = (b[0] - a[0]) * 111_320;
  const dx = (b[1] - a[1]) * 111_320 * Math.cos((a[0] * Math.PI) / 180);
  return Math.hypot(dx, dy);
}

/** Assumed cruising speed and per-hop start/stop allowance for the estimate. */
const CRUISE_MPS = 11;
const START_STOP_SECONDS = 20;

const HOP_SECONDS = new Map<string, number>();
YELLOW_SERVICE_SEGMENTS.forEach((segment, i) => {
  let length = 0;
  for (let k = 1; k < segment.length; k++) length += metres(segment[k - 1]!, segment[k]!);
  const seconds = Math.round(length / CRUISE_MPS + START_STOP_SECONDS);
  const a = YELLOW_SERVICE_ORDER[i]!;
  const b = YELLOW_SERVICE_ORDER[i + 1]!;
  HOP_SECONDS.set(`${a}>${b}`, seconds);
  HOP_SECONDS.set(`${b}>${a}`, seconds);
});

/** Estimated ride seconds between two adjacent served Yellow Line stations. */
export function yellowHopSeconds(fromId: string, toId: string): number | undefined {
  return HOP_SECONDS.get(`${fromId}>${toId}`);
}

/** CMRL timetable w.e.f. 24 Nov 2026, minutes from midnight IST. */
export const YELLOW_SCHEDULE = {
  firstDepartMin: 7 * 60,
  lastDepartMin: 21 * 60,
  peakHeadwayMin: 10,
  offPeakHeadwayMin: 15,
  /** Monday to Saturday only; Sundays have no peak service. */
  peakWindows: [
    [8 * 60, 11 * 60],
    [17 * 60, 20 * 60],
  ] as [number, number][],
  dwellSeconds: 25,
};

/** Departure minutes from either terminus (both ends share the timetable). */
export function yellowDepartures(dayType: DayType): number[] {
  const s = YELLOW_SCHEDULE;
  const out: number[] = [];
  let t = s.firstDepartMin;
  while (t <= s.lastDepartMin) {
    out.push(t);
    const peak = dayType !== "sunday" && s.peakWindows.some(([from, to]) => t >= from && t < to);
    t += peak ? s.peakHeadwayMin : s.offPeakHeadwayMin;
  }
  return out;
}
