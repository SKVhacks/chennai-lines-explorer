import { OSM_LINE_ORDER } from "./network.generated";
import { DWELL_SECONDS, HOP_SOURCE, hopSeconds } from "./hoptimes.generated";
import { TIMETABLE_SOURCE } from "./timetable.generated";
import type { DirectionIndex, LineId } from "./types";

export { TIMETABLE_SOURCE, HOP_SOURCE };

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
/** Off-peak/base headway in minutes, as published by Google transit for CMRL. */
const HEADWAY_MIN = 7;

interface StopSeed {
  stationId: string;
  line: CorridorId;
  lineIndex: number;
  nextLine?: CorridorId;
  nextLineIndex?: number;
}

/** Seeds for a stretch of one corridor, inclusive, following the line order. */
function segment(line: CorridorId, fromId: string, toId: string): StopSeed[] {
  const order = OSM_LINE_ORDER[line];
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

interface PatternSpec {
  key: string;
  /** Corridor the service is listed under. */
  line: CorridorId;
  direction: DirectionIndex;
  seeds: StopSeed[];
  interCorridor?: boolean;
  /** Station used to align the pattern with Google's observed departures. */
  anchorStation: string;
  /** Observed departure at the anchor station, minutes from midnight (IST). */
  anchorMin: number;
  /** Grid phase: 0 runs on the anchor slot, 1 runs on the alternate slot. */
  slot: 0 | 1;
  /** Slots per cycle on this corridor+direction (2 = alternating services). */
  slots: 1 | 2;
  /** First and last departure from the origin, minutes from midnight. */
  firstDepartMin: number;
  lastDepartMin: number;
}

const GREEN = OSM_LINE_ORDER.green;
const BLUE = OSM_LINE_ORDER.blue;
const GREEN_N = GREEN[0]!; // chennai-central
const GREEN_S = GREEN[GREEN.length - 1]!; // st-thomas-mount
const BLUE_N = BLUE[0]!; // wimco-depot
const BLUE_S = BLUE[BLUE.length - 1]!; // airport

/**
 * Service patterns calibrated against Google transit departures observed on a
 * weekday afternoon at Vadapalani (Green) and Saidapet (Blue):
 *   Green southbound  15:26 St. Thomas Mount, 15:33 Airport (inter-corridor)
 *   Green northbound  15:22 from St. Thomas Mount, 15:29 from Airport
 *   Blue  southbound  15:38 Airport, every 7 min
 *   Blue  northbound  15:22 Wimco Nagar Depot, every 7 min
 */
const PATTERNS: PatternSpec[] = [
  {
    key: "g0",
    line: "green",
    direction: 0,
    seeds: segment("green", GREEN_N, GREEN_S),
    anchorStation: "vadapalani",
    anchorMin: 15 * 60 + 26 + 15 / 60,
    slot: 0,
    slots: 2,
    firstDepartMin: 291,
    lastDepartMin: 1371,
  },
  {
    key: "g0i",
    line: "green",
    direction: 0,
    seeds: join(segment("green", GREEN_N, INTERCHANGE), segment("blue", INTERCHANGE, BLUE_S)),
    interCorridor: true,
    anchorStation: "vadapalani",
    anchorMin: 15 * 60 + 26 + 15 / 60,
    slot: 1,
    slots: 2,
    firstDepartMin: 298,
    lastDepartMin: 1364,
  },
  {
    key: "g1",
    line: "green",
    direction: 1,
    seeds: segment("green", GREEN_S, GREEN_N),
    anchorStation: "vadapalani",
    anchorMin: 15 * 60 + 22 + 38 / 60,
    slot: 0,
    slots: 2,
    firstDepartMin: 301,
    lastDepartMin: 1377,
  },
  {
    key: "g1i",
    line: "green",
    direction: 1,
    seeds: join(segment("blue", BLUE_S, INTERCHANGE), segment("green", INTERCHANGE, GREEN_N)),
    interCorridor: true,
    anchorStation: "vadapalani",
    anchorMin: 15 * 60 + 22 + 38 / 60,
    slot: 1,
    slots: 2,
    firstDepartMin: 308,
    lastDepartMin: 1370,
  },
  {
    key: "b0",
    line: "blue",
    direction: 0,
    seeds: segment("blue", BLUE_N, BLUE_S),
    anchorStation: "saidapet",
    anchorMin: 15 * 60 + 38 + 35 / 60,
    slot: 0,
    slots: 1,
    firstDepartMin: 296,
    lastDepartMin: 1367,
  },
  {
    key: "b1",
    line: "blue",
    direction: 1,
    seeds: segment("blue", BLUE_S, BLUE_N),
    anchorStation: "saidapet",
    anchorMin: 15 * 60 + 22 + 58 / 60,
    slot: 0,
    slots: 1,
    firstDepartMin: 291,
    lastDepartMin: 1367,
  },
];

/** Stop times from a departure minute, using Google ride seconds + dwell. */
function stopsFrom(seeds: StopSeed[], departMin: number): TrainStop[] {
  const stops: TrainStop[] = [];
  let timeMin = departMin;
  for (let i = 0; i < seeds.length; i++) {
    const next = seeds[i + 1];
    const rideSec = next ? hopSeconds(seeds[i]!.stationId, next.stationId) ?? FALLBACK_RIDE_SEC : undefined;
    stops.push(rideSec == null ? { ...seeds[i]!, timeMin } : { ...seeds[i]!, timeMin, rideSec });
    if (rideSec != null) timeMin += (rideSec + (i === 0 ? 0 : DWELL_SECONDS)) / 60;
  }
  return stops;
}

function build(): TrainRun[] {
  const runs: TrainRun[] = [];
  for (const spec of PATTERNS) {
    if (spec.seeds.length < 2) continue;
    // Offset from origin departure to the anchor station on this pattern.
    const probe = stopsFrom(spec.seeds, 0);
    const anchor = probe.find((s) => s.stationId === spec.anchorStation);
    if (!anchor) continue;
    const cycle = HEADWAY_MIN * spec.slots;
    const baseDepart = spec.anchorMin - anchor.timeMin + spec.slot * HEADWAY_MIN;
    // Walk the fixed grid across the pattern's service window.
    const firstK = Math.ceil((spec.firstDepartMin - baseDepart) / cycle);
    const lastK = Math.floor((spec.lastDepartMin - baseDepart) / cycle);
    for (let k = firstK; k <= lastK; k++) {
      const departMin = baseDepart + k * cycle;
      const stops = stopsFrom(spec.seeds, departMin);
      runs.push({
        id: `${spec.key}-${Math.round(departMin * 60)}`,
        line: spec.line,
        direction: spec.direction,
        stops,
        departMin,
        arriveMin: stops[stops.length - 1]!.timeMin,
        originId: stops[0]!.stationId,
        destinationId: stops[stops.length - 1]!.stationId,
        ...(spec.interCorridor ? { interCorridor: true } : {}),
      });
    }
  }
  return runs;
}

/** True when no corridor switch happens between two stop indices of a run. */
export function sameCorridorSpan(run: TrainRun, i: number, j: number): boolean {
  const [lo, hi] = i <= j ? [i, j] : [j, i];
  for (let k = lo; k < hi; k++) if (run.stops[k]!.nextLine) return false;
  return true;
}

let cache: TrainRun[] | null = null;

/** Every scheduled train of the service day, ordered by departure. */
export function trainRuns(): TrainRun[] {
  if (!cache) cache = build().sort((a, b) => a.departMin - b.departMin);
  return cache;
}

const byStation = new Map<string, TrainRun[]>();

/** Trains that call at a station (excluding it as their final stop). */
export function runsCallingAt(stationId: string): TrainRun[] {
  let list = byStation.get(stationId);
  if (!list) {
    list = trainRuns().filter((run) => run.stops.some((s) => s.stationId === stationId));
    byStation.set(stationId, list);
  }
  return list;
}

/** First and last departure of the day for a corridor, minutes from midnight. */
export function lineServiceSpan(line: LineId) {
  const runs = trainRuns().filter((r) => r.line === line);
  if (!runs.length) return { firstDepartureMin: 5 * 60, lastDepartureMin: 23 * 60 };
  return {
    firstDepartureMin: Math.min(...runs.map((r) => r.departMin)),
    lastDepartureMin: Math.max(...runs.map((r) => r.departMin % 1440)),
  };
}

/** Last minute of the day at which any train is still departing a terminus. */
export function networkServiceSpan() {
  const runs = trainRuns();
  return {
    firstDepartureMin: Math.min(...runs.map((r) => r.departMin)),
    lastDepartureMin: Math.max(...runs.map((r) => r.departMin % 1440)),
  };
}
