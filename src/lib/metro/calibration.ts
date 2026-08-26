/**
 * SINGLE SOURCE OF TRUTH FOR TRAIN TIMINGS.
 *
 * Everything the schedule generator needs to place trains in time lives here:
 * anchors (phase), cycle length (headway of one pattern), service window and
 * dwell time — per day type. Station-to-station ride seconds are NOT duplicated
 * here; they come from `hoptimes.generated.ts` (captured from Google transit).
 *
 * HOW TO RECALIBRATE (no engine code changes needed):
 *   1. bun run scripts/verify-timings.ts
 *   2. For every row with drift, copy the suggested `anchorMin` into the
 *      matching pattern below and update `observedOn`.
 *   3. Re-run the script until drift is ~0.
 *
 * `anchorMin` = minutes from midnight IST of a real observed departure of that
 * pattern at `anchorStation` (fractions allowed, e.g. 35/60 for :35 seconds).
 * `cycleMin` = minutes between two consecutive trains OF THAT PATTERN.
 */

import type { DirectionIndex } from "./types";

export type CorridorId = "green" | "blue";
export type DayType = "weekday" | "saturday" | "sunday";

/** Which physical run a pattern describes. */
export type PatternKind =
  /** Stays on its own corridor, terminus to terminus. */
  | "direct"
  /** Through service that switches corridor at Alandur (Green <-> Airport). */
  | "interCorridor";

export interface PatternCalibration {
  key: string;
  line: CorridorId;
  direction: DirectionIndex;
  kind: PatternKind;
  anchorStation: string;
  anchorMin: number;
  cycleMin: number;
  /** First / last departure from the origin terminus, minutes from midnight. */
  firstDepartMin: number;
  lastDepartMin: number;
  /** Date the anchor was observed, so stale calibration is visible. */
  observedOn: string;
  /** Free-form note kept next to the numbers. */
  note?: string;
}

export interface DayCalibration {
  /** Seconds a train stands at a station before departing. */
  dwellSeconds: number;
  patterns: PatternCalibration[];
}

const h = (hour: number, min: number, sec = 0) => hour * 60 + min + sec / 60;

/**
 * WEEKDAY — calibrated against Google transit departures observed at
 * Vadapalani (Green) and Saidapet (Blue) on 2026-08-21 (Friday evening).
 * Base headway is 6 min per direction per corridor; on Green the slots
 * alternate between the St. Thomas Mount service and the Airport through
 * service, so each Green pattern itself repeats every 12 min.
 */
const WEEKDAY: DayCalibration = {
  dwellSeconds: 25,
  patterns: [
    {
      key: "g0",
      line: "green",
      direction: 0,
      kind: "direct",
      anchorStation: "vadapalani",
      anchorMin: h(18, 17, 35),
      cycleMin: 12,
      firstDepartMin: 291,
      lastDepartMin: 1371,
      observedOn: "2026-08-21 (re-verified vs Google transit)",
      note: "Chennai Central -> St. Thomas Mount",
    },
    {
      key: "g0i",
      line: "green",
      direction: 0,
      kind: "interCorridor",
      anchorStation: "vadapalani",
      anchorMin: h(18, 11, 35),
      cycleMin: 12,
      firstDepartMin: 298,
      lastDepartMin: 1364,
      observedOn: "2026-08-21 (re-verified vs Google transit)",
      note: "Chennai Central -> Airport through service via Alandur",
    },
    {
      key: "g1",
      line: "green",
      direction: 1,
      kind: "direct",
      anchorStation: "vadapalani",
      anchorMin: h(18, 17, 38),
      cycleMin: 12,
      firstDepartMin: 301,
      lastDepartMin: 1377,
      observedOn: "2026-08-21 (re-verified vs Google transit)",
      note: "St. Thomas Mount -> Chennai Central",
    },
    {
      key: "g1i",
      line: "green",
      direction: 1,
      kind: "interCorridor",
      anchorStation: "vadapalani",
      anchorMin: h(18, 23, 8),
      cycleMin: 12,
      firstDepartMin: 308,
      lastDepartMin: 1370,
      observedOn: "2026-08-21 (re-verified vs Google transit)",
      note: "Airport -> Chennai Central through service via Alandur",
    },
    {
      key: "b0",
      line: "blue",
      direction: 0,
      kind: "direct",
      anchorStation: "saidapet",
      anchorMin: h(18, 10, 55),
      cycleMin: 6,
      firstDepartMin: 296,
      lastDepartMin: 1367,
      observedOn: "2026-08-21 (re-verified vs Google transit)",
      note: "Wimco Nagar Depot -> Airport",
    },
    {
      key: "b1",
      line: "blue",
      direction: 1,
      kind: "direct",
      anchorStation: "saidapet",
      anchorMin: h(18, 11, 58),
      cycleMin: 6,
      firstDepartMin: 291,
      lastDepartMin: 1367,
      observedOn: "2026-08-21 (re-verified vs Google transit)",
      note: "Airport -> Wimco Nagar Depot",
    },
  ],
};

/** Scale a day calibration to a different headway / service window. */
function derive(
  base: DayCalibration,
  opts: {
    dwellSeconds?: number;
    /** Multiplier applied to every pattern cycle (1.17 => 6 min becomes 7 min). */
    headwayFactor: number;
    /** Minutes added to the first departure of every pattern. */
    startShiftMin: number;
    /** Minutes removed from the last departure of every pattern. */
    endShiftMin: number;
    observedOn: string;
    note: string;
  },
): DayCalibration {
  return {
    dwellSeconds: opts.dwellSeconds ?? base.dwellSeconds,
    patterns: base.patterns.map((p) => ({
      ...p,
      cycleMin: Math.round(p.cycleMin * opts.headwayFactor * 100) / 100,
      firstDepartMin: p.firstDepartMin + opts.startShiftMin,
      lastDepartMin: p.lastDepartMin - opts.endShiftMin,
      observedOn: opts.observedOn,
      note: p.note ? `${p.note} (${opts.note})` : opts.note,
    })),
  };
}

/**
 * SATURDAY — calibrated against Google transit departures observed at
 * Vadapalani (Green) and Saidapet (Blue) on 2026-08-22 (Saturday late morning).
 * Steady-state Saturday service: Blue 7 min per direction, Green 7 min per
 * direction split between the St. Thomas Mount and Airport services, so each
 * Green pattern repeats every 14 min.
 */
const SATURDAY_ANCHORS: Record<string, { anchorMin: number; cycleMin: number }> = {
  g0: { anchorMin: h(11, 56, 15), cycleMin: 14 },
  g0i: { anchorMin: h(12, 3, 15), cycleMin: 14 },
  g1: { anchorMin: h(11, 17, 38), cycleMin: 14 },
  g1i: { anchorMin: h(11, 24, 8), cycleMin: 14 },
  b0: { anchorMin: h(11, 47, 35), cycleMin: 7 },
  b1: { anchorMin: h(11, 17, 58), cycleMin: 7 },
};

const SATURDAY: DayCalibration = {
  dwellSeconds: WEEKDAY.dwellSeconds,
  patterns: WEEKDAY.patterns.map((p) => {
    const a = SATURDAY_ANCHORS[p.key];
    return {
      ...p,
      anchorMin: a?.anchorMin ?? p.anchorMin,
      cycleMin: a?.cycleMin ?? p.cycleMin,
      observedOn: "2026-08-22 (verified vs Google transit, Saturday)",
      note: p.note ? `${p.note} (Saturday service)` : "Saturday service",
    };
  }),
};

/**
 * SERVICE WINDOWS — first / last departure per pattern per day type, taken from
 * the CMRL line timetables published by Moovit (line PDFs 203248641 Blue,
 * 35287976 Green, 35287975 Inter-corridor; captured 2026-08-26). Moovit exposes
 * only these operating spans publicly, not station-by-station departure times,
 * so headway/phase still come from the Google transit anchors above.
 */
const SERVICE_WINDOWS: Record<
  DayType,
  Record<string, { firstDepartMin: number; lastDepartMin: number }>
> = {
  weekday: {
    b0: { firstDepartMin: h(4, 56), lastDepartMin: h(23, 0) },
    b1: { firstDepartMin: h(4, 56), lastDepartMin: h(23, 0) },
    g0: { firstDepartMin: h(5, 5), lastDepartMin: h(23, 4) },
    g1: { firstDepartMin: h(5, 1), lastDepartMin: h(22, 55) },
    g0i: { firstDepartMin: h(4, 56), lastDepartMin: h(23, 20) },
    g1i: { firstDepartMin: h(5, 5), lastDepartMin: h(23, 5) },
  },
  saturday: {
    b0: { firstDepartMin: h(4, 56), lastDepartMin: h(23, 0) },
    b1: { firstDepartMin: h(4, 56), lastDepartMin: h(23, 0) },
    g0: { firstDepartMin: h(5, 5), lastDepartMin: h(23, 4) },
    g1: { firstDepartMin: h(5, 1), lastDepartMin: h(22, 55) },
    g0i: { firstDepartMin: h(4, 56), lastDepartMin: h(23, 20) },
    g1i: { firstDepartMin: h(5, 5), lastDepartMin: h(23, 5) },
  },
  sunday: {
    b0: { firstDepartMin: h(5, 2), lastDepartMin: h(23, 7) },
    b1: { firstDepartMin: h(4, 51), lastDepartMin: h(23, 17) },
    g0: { firstDepartMin: h(5, 0), lastDepartMin: h(23, 15) },
    g1: { firstDepartMin: h(5, 0), lastDepartMin: h(23, 10) },
    g0i: { firstDepartMin: h(5, 10), lastDepartMin: h(23, 0) },
    g1i: { firstDepartMin: h(5, 5), lastDepartMin: h(22, 45) },
  },
};

/** Apply the published first/last departures to a day's patterns. */
function withServiceWindows(day: DayCalibration, dayType: DayType): DayCalibration {
  const windows = SERVICE_WINDOWS[dayType];
  return {
    ...day,
    patterns: day.patterns.map((p) => {
      const w = windows[p.key];
      return w ? { ...p, ...w } : p;
    }),
  };
}

/**
 * SUNDAY — reduced service: ~10 min Blue headway (Green pattern ~20 min), with
 * first/last departures from the published Sunday timetable.
 */
const SUNDAY = derive(WEEKDAY, {
  headwayFactor: 10 / 6,
  startShiftMin: 0,
  endShiftMin: 0,
  observedOn: "2026-08-26 (service span from CMRL/Moovit timetable; headway estimated)",
  note: "Sunday headway",
});

export const CALIBRATION: Record<DayType, DayCalibration> = {
  weekday: withServiceWindows(WEEKDAY, "weekday"),
  saturday: withServiceWindows(SATURDAY, "saturday"),
  sunday: withServiceWindows(SUNDAY, "sunday"),
};

/** Map an IST date to the day type whose schedule applies. */
export function dayTypeFor(date = new Date()): DayType {
  const ist = new Date(date.getTime() + 5.5 * 3600 * 1000);
  const day = ist.getUTCDay();
  if (day === 0) return "sunday";
  if (day === 6) return "saturday";
  return "weekday";
}

export const CALIBRATION_SOURCE = {
  provider:
    "CMRL line timetables via Moovit (service spans) + Google Maps Routes API TRANSIT observations (headway & phase)",
  weekdayObservedOn: "2026-08-26",
  anchors: WEEKDAY.patterns.length,
};

