import { OSM_LINE_ORDER } from "./network.generated";
import { HOP_SOURCE, hopSeconds } from "./hoptimes.generated";
import { TIMETABLE_SOURCE } from "./timetable.generated";
import {
  CALIBRATION,
  CALIBRATION_SOURCE,
  dayTypeFor,
  type DayCalibration,
  type DayType,
  type PatternCalibration,
} from "./calibration";
import type { DirectionIndex, LineId } from "./types";
import { YELLOW_SCHEDULE, YELLOW_SERVICE_ORDER, yellowDepartures, yellowHopSeconds } from "./yellow-service";

const LINE_ORDER: Record<CorridorId, string[]> = { ...OSM_LINE_ORDER, yellow: YELLOW_SERVICE_ORDER };

export { TIMETABLE_SOURCE, HOP_SOURCE, CALIBRATION_SOURCE, dayTypeFor };
export type { DayType };

export type CorridorId = Exclude<LineId, "inter">;

export interface TrainStop {
  stationId: string;
  /** Corridor this stop belongs to. */
  line: CorridorId;
  /** Index of this stop in the full line order (forward). */
  lineIndex: number;
  /** Scheduled minute from midnight (IST). May exceed 1440 for post-midnight. */
  timeMin: number;
  /** Running seconds from this stop to the next one (dwell excluded). */
  rideSec?: number;
  /** Set at an interchange where the train switches corridor for the next hop. */
  nextLine?: CorridorId;
  nextLineIndex?: number;
}

export interface TrainRun {
  id: string;
  line: Exclude<LineId, "inter">;
  direction: DirectionIndex;
  stops: TrainStop[];
  departMin: number;
  arriveMin: number;
  originId: string;
  destinationId: string;
  /** True when the train switches corridor mid-run (inter-corridor service). */
  interCorridor?: boolean;
}

const INTERCHANGE = "alandur";
const FALLBACK_RIDE_SEC = 120;

interface StopSeed {
  stationId: string;
  line: CorridorId;
  lineIndex: number;
  nextLine?: CorridorId;
  nextLineIndex?: number;
}

/** Seeds for a stretch of one corridor, inclusive, following the line order. */
function segment(line: CorridorId, fromId: string, toId: string): StopSeed[] {
  const order = LINE_ORDER[line];
  const a = order.indexOf(fromId);
  const b = order.indexOf(toId);
  if (a < 0 || b < 0) return [];
  const step = b > a ? 1 : -1;
  const seeds: StopSeed[] = [];
  for (let i = a; ; i += step) {
    seeds.push({ stationId: order[i]!, line, lineIndex: i });
    if (i === b) break;
  }
  return seeds;
}

/** Join two corridor stretches at Alandur (shared stop kept once). */
function join(head: StopSeed[], tail: StopSeed[]): StopSeed[] {
  if (!head.length || !tail.length) return head.length ? head : tail;
  const last = head[head.length - 1]!;
  const next = tail[0]!.stationId === last.stationId ? tail.slice(1) : tail;
  if (!next.length) return head;
  const link: StopSeed = { ...last, nextLine: next[0]!.line, nextLineIndex: next[0]!.lineIndex };
  return [...head.slice(0, -1), link, ...next];
}

const GREEN = OSM_LINE_ORDER.green;
const BLUE = OSM_LINE_ORDER.blue;
const GREEN_N = GREEN[0]!; // chennai-central
const GREEN_S = GREEN[GREEN.length - 1]!; // st-thomas-mount
const BLUE_N = BLUE[0]!; // wimco-depot
const BLUE_S = BLUE[BLUE.length - 1]!; // airport

/** Station sequence implied by a calibrated pattern. */
function seedsFor(spec: PatternCalibration): StopSeed[] {
  if (spec.kind === "direct") {
    return spec.line === "green"
      ? spec.direction === 0
        ? segment("green", GREEN_N, GREEN_S)
        : segment("green", GREEN_S, GREEN_N)
      : spec.direction === 0
        ? segment("blue", BLUE_N, BLUE_S)
        : segment("blue", BLUE_S, BLUE_N);
  }
  // Inter-corridor through service via Alandur.
  return spec.direction === 0
    ? join(segment("green", GREEN_N, INTERCHANGE), segment("blue", INTERCHANGE, BLUE_S))
    : join(segment("blue", BLUE_S, INTERCHANGE), segment("green", INTERCHANGE, GREEN_N));
}

/** Stop times from a departure minute, using Google ride seconds + dwell. */
function stopsFrom(seeds: StopSeed[], departMin: number, dwellSeconds: number): TrainStop[] {
  const stops: TrainStop[] = [];
  let timeMin = departMin;
  for (let i = 0; i < seeds.length; i++) {
    const next = seeds[i + 1];
    const rideSec = next ? hopSeconds(seeds[i]!.stationId, next.stationId) ?? yellowHopSeconds(seeds[i]!.stationId, next.stationId) ?? FALLBACK_RIDE_SEC : undefined;
    stops.push(rideSec == null ? { ...seeds[i]!, timeMin } : { ...seeds[i]!, timeMin, rideSec });
    if (rideSec != null) timeMin += (rideSec + (i === 0 ? 0 : dwellSeconds)) / 60;
  }
  return stops;
}

/** Departure minute from the origin that puts the anchor on its observed time. */
function baseDepartMin(spec: PatternCalibration, seeds: StopSeed[], dwellSeconds: number): number | null {
  const probe = stopsFrom(seeds, 0, dwellSeconds);
  const anchor = probe.find((s) => s.stationId === spec.anchorStation);
  if (!anchor) return null;
  return spec.anchorMin - anchor.timeMin;
}

function build(day: DayCalibration): TrainRun[] {
  const runs: TrainRun[] = [];
  for (const spec of day.patterns) {
    const seeds = seedsFor(spec);
    if (seeds.length < 2) continue;
    const base = baseDepartMin(spec, seeds, day.dwellSeconds);
    if (base == null) continue;
    const cycle = spec.cycleMin;
    // Walk the fixed grid across the pattern's service window.
    const firstK = Math.ceil((spec.firstDepartMin - base) / cycle);
    const lastK = Math.floor((spec.lastDepartMin - base) / cycle);
    for (let k = firstK; k <= lastK; k++) {
      const departMin = base + k * cycle;
      const stops = stopsFrom(seeds, departMin, day.dwellSeconds);
      runs.push({
        id: `${spec.key}-${Math.round(departMin * 60)}`,
        line: spec.line,
        direction: spec.direction,
        stops,
        departMin,
        arriveMin: stops[stops.length - 1]!.timeMin,
        originId: stops[0]!.stationId,
        destinationId: stops[stops.length - 1]!.stationId,
        ...(spec.kind === "interCorridor" ? { interCorridor: true } : {}),
      });
    }
  }
  return runs;
}

/** Yellow Line runs on CMRL's published headway bands, both directions. */
function buildYellow(dayType: DayType): TrainRun[] {
  const first = YELLOW_SERVICE_ORDER[0]!;
  const last = YELLOW_SERVICE_ORDER[YELLOW_SERVICE_ORDER.length - 1]!;
  const runs: TrainRun[] = [];
  for (const direction of [0, 1] as const) {
    const seeds = direction === 0 ? segment("yellow", first, last) : segment("yellow", last, first);
    for (const departMin of yellowDepartures(dayType)) {
      const stops = stopsFrom(seeds, departMin, YELLOW_SCHEDULE.dwellSeconds);
      runs.push({
        id: `y${direction}-${Math.round(departMin * 60)}`,
        line: "yellow",
        direction,
        stops,
        departMin,
        arriveMin: stops[stops.length - 1]!.timeMin,
        originId: stops[0]!.stationId,
        destinationId: stops[stops.length - 1]!.stationId,
      });
    }
  }
  return runs;
}

/** Scheduled departure times of one calibrated pattern at one station. */
export function patternTimesAt(
  spec: PatternCalibration,
  stationId: string,
  dayType: DayType = "weekday",
): number[] {
  const day = CALIBRATION[dayType];
  const seeds = seedsFor(spec);
  const base = baseDepartMin(spec, seeds, day.dwellSeconds);
  if (base == null) return [];
  const probe = stopsFrom(seeds, 0, day.dwellSeconds);
  const stop = probe.find((s) => s.stationId === stationId);
  if (!stop) return [];
  const times: number[] = [];
  const firstK = Math.ceil((spec.firstDepartMin - base) / spec.cycleMin);
  const lastK = Math.floor((spec.lastDepartMin - base) / spec.cycleMin);
  for (let k = firstK; k <= lastK; k++) times.push(base + k * spec.cycleMin + stop.timeMin);
  return times;
}

/** True when no corridor switch happens between two stop indices of a run. */
export function sameCorridorSpan(run: TrainRun, i: number, j: number): boolean {
  const [lo, hi] = i <= j ? [i, j] : [j, i];
  for (let k = lo; k < hi; k++) if (run.stops[k]!.nextLine) return false;
  return true;
}

const runCache = new Map<DayType, TrainRun[]>();
const stationCache = new Map<DayType, Map<string, TrainRun[]>>();
const displayCache = new Map<DayType, DisplayTrainRun[]>();

export interface DisplayTrainRun {
  run: TrainRun;
  /** Simulated marker identity, not a CMRL vehicle identifier. */
  id: string;
  visibleFromMin: number;
  nextRunId?: string;
}

/** Pair scheduled reverse trips for display only; never alter departure times. */
export function displayTrainRuns(dayType: DayType = activeDayType()): DisplayTrainRun[] {
  const cached = displayCache.get(dayType);
  if (cached) return cached;
  const display: DisplayTrainRun[] = [];
  for (const run of trainRuns(dayType)) {
    const previous = display.filter((candidate) => {
      const inbound = candidate.run;
      return !candidate.nextRunId && inbound.arriveMin <= run.departMin &&
        inbound.originId === run.destinationId && inbound.destinationId === run.originId &&
        inbound.direction !== run.direction &&
        inbound.stops.at(-1)?.line === run.stops[0]?.line &&
        Boolean(inbound.interCorridor) === Boolean(run.interCorridor);
    }).sort((a, b) => a.run.arriveMin - b.run.arriveMin)[0];
    if (previous) previous.nextRunId = run.id;
    display.push({ run, id: previous?.id ?? run.id,
      visibleFromMin: previous?.run.arriveMin ?? run.departMin });
  }
  displayCache.set(dayType, display);
  return display;
}

/** Day type currently in effect (IST). */
export function activeDayType(): DayType {
  return dayTypeFor();
}

/** Every scheduled train of the service day, ordered by departure. */
export function trainRuns(dayType: DayType = activeDayType()): TrainRun[] {
  let runs = runCache.get(dayType);
  if (!runs) {
    runs = [...build(CALIBRATION[dayType]), ...buildYellow(dayType)].sort((a, b) => a.departMin - b.departMin);
    runCache.set(dayType, runs);
  }
  return runs;
}

/** Trains that call at a station (excluding it as their final stop). */
export function runsCallingAt(stationId: string, dayType: DayType = activeDayType()): TrainRun[] {
  let byStation = stationCache.get(dayType);
  if (!byStation) {
    byStation = new Map();
    stationCache.set(dayType, byStation);
  }
  let list = byStation.get(stationId);
  if (!list) {
    list = trainRuns(dayType).filter((run) => run.stops.some((s) => s.stationId === stationId));
    byStation.set(stationId, list);
  }
  return list;
}

/** First and last departure of the day for a corridor, minutes from midnight. */
export function lineServiceSpan(line: LineId, dayType: DayType = activeDayType()) {
  const runs = trainRuns(dayType).filter((r) => r.line === line);
  if (!runs.length) return { firstDepartureMin: 5 * 60, lastDepartureMin: 23 * 60 };
  return {
    firstDepartureMin: Math.min(...runs.map((r) => r.departMin)),
    lastDepartureMin: Math.max(...runs.map((r) => r.departMin % 1440)),
  };
}

/** Last minute of the day at which any train is still departing a terminus. */
export function networkServiceSpan(dayType: DayType = activeDayType()) {
  const runs = trainRuns(dayType);
  return {
    firstDepartureMin: Math.min(...runs.map((r) => r.departMin)),
    lastDepartureMin: Math.max(...runs.map((r) => r.departMin % 1440)),
  };
}
