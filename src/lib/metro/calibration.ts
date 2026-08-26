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

<<<<<<< HEAD

/**
 * SUNDAY — reduced service: later start and ~10 min Blue headway
 * (Green pattern ~20 min). Run the verify script on a Sunday to sharpen.
=======
/**
 * SUNDAY — reduced service derived from the Google-anchored weekday grid:
 * ~10 min Blue headway (each Green pattern ~20 min), service starting an hour
 * later and ending an hour earlier.
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
 */
const SUNDAY = derive(WEEKDAY, {
  headwayFactor: 10 / 6,
  startShiftMin: 60,
<<<<<<< HEAD
  endShiftMin: 0,
  observedOn: "unverified - derived from weekday",
=======
  endShiftMin: 60,
  observedOn: "2026-08-21 (derived from Google transit weekday anchors)",
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
  note: "Sunday headway",
});

export const CALIBRATION: Record<DayType, DayCalibration> = {
  weekday: WEEKDAY,
  saturday: SATURDAY,
  sunday: SUNDAY,
};

<<<<<<< HEAD
=======

>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
/** Map an IST date to the day type whose schedule applies. */
export function dayTypeFor(date = new Date()): DayType {
  const ist = new Date(date.getTime() + 5.5 * 3600 * 1000);
  const day = ist.getUTCDay();
  if (day === 0) return "sunday";
  if (day === 6) return "saturday";
  return "weekday";
}

export const CALIBRATION_SOURCE = {
  provider: "Google Maps Platform - Routes API (TRANSIT) observations",
  weekdayObservedOn: "2026-08-21",
  anchors: WEEKDAY.patterns.length,
};
<<<<<<< HEAD
=======

>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
