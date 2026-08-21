import { OSM_LINE_ORDER } from "./network.generated";
import { DWELL_SECONDS, HOP_SOURCE, hopSeconds } from "./hoptimes.generated";
import { TIMETABLE, TIMETABLE_SOURCE } from "./timetable.generated";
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
/** Every Nth eligible train through Alandur runs as an inter-corridor service. */
const INTER_EVERY = 4;
const FALLBACK_RIDE_SEC = 120;

interface StopSeed {
  stationId: string;
  line: CorridorId;
  lineIndex: number;
  nextLine?: CorridorId;
  nextLineIndex?: number;
}

/**
 * Continue a run onto the other corridor at Alandur, so it keeps travelling in
 * the same geographic direction (both orders run north -> south).
 */
function divertAtAlandur(seeds: StopSeed[]): StopSeed[] | null {
  const k = seeds.findIndex((s) => s.stationId === INTERCHANGE);
  if (k <= 0 || k >= seeds.length - 1) return null;
  const line = seeds[k]!.line;
  const other: CorridorId = line === "blue" ? "green" : "blue";
  const forward = seeds[k]!.lineIndex > seeds[k - 1]!.lineIndex;
  const order = OSM_LINE_ORDER[other];
  const start = order.indexOf(INTERCHANGE);
  if (start < 0) return null;

  const head = seeds.slice(0, k + 1).map((s) => ({ ...s }));
  const tail: StopSeed[] = [];
  for (let i = start + (forward ? 1 : -1); i >= 0 && i < order.length; i += forward ? 1 : -1) {
    tail.push({ stationId: order[i]!, line: other, lineIndex: i });
  }
  if (!tail.length) return null;
  head[k] = { ...head[k]!, nextLine: other, nextLineIndex: start };
  return [...head, ...tail];
}

function build(): TrainRun[] {
  const runs: TrainRun[] = [];
  let interSeq = 0;
  TIMETABLE.forEach((row, rowIndex) => {
    const [code, direction, startIndex, departMin, offsets] = row;
    const line: CorridorId = code === "b" ? "blue" : "green";
    const order = OSM_LINE_ORDER[line];
    const len = order.length;
    const scheduled = [departMin, ...offsets.map((o) => departMin + o)];
    let ids: StopSeed[] = scheduled.map((_, i) => {
      const dirIndex = startIndex + i;
      const lineIndex = direction === 0 ? dirIndex : len - 1 - dirIndex;
      return { stationId: order[lineIndex]!, line, lineIndex };
    });

    let interCorridor = false;
    if (ids.some((s) => s.stationId === INTERCHANGE)) {
      if (interSeq++ % INTER_EVERY === 0) {
        const diverted = divertAtAlandur(ids);
        if (diverted) {
          ids = diverted;
          interCorridor = true;
        }
      }
    }

    // Departure from the origin stays exactly on the published timetable; every
    // following stop time is rebuilt from the Google-captured ride seconds plus
    // the station dwell, falling back to the timetable offset per hop.
    const stops: TrainStop[] = [];
    let timeMin = departMin;
    for (let i = 0; i < ids.length; i++) {
      const next = ids[i + 1];
      let rideSec: number | undefined;
      if (next) {
        const google = hopSeconds(ids[i]!.stationId, next.stationId);
        const fallbackMin = scheduled[i + 1] != null && scheduled[i] != null
          ? Math.max(0.5, scheduled[i + 1]! - scheduled[i]!)
          : null;
        rideSec =
          google ?? (fallbackMin != null ? Math.round(fallbackMin * 60 * 0.8) : FALLBACK_RIDE_SEC);
      }
      stops.push(rideSec == null ? { ...ids[i]!, timeMin } : { ...ids[i]!, timeMin, rideSec });
      if (rideSec != null) timeMin += (rideSec + (i === 0 ? 0 : DWELL_SECONDS)) / 60;
    }

    runs.push({
      id: `${line}-${direction}-${departMin}-${rowIndex}`,
      line,
      direction,
      stops,
      departMin,
      arriveMin: stops[stops.length - 1]!.timeMin,
      originId: stops[0]!.stationId,
      destinationId: stops[stops.length - 1]!.stationId,
      ...(interCorridor ? { interCorridor: true } : {}),
    });
  });
  return dedupeAtInterchange(runs);
}

/** Minimum spacing (minutes) allowed between two trains on the same track. */
const MIN_HEADWAY_MIN = 2.5;

/**
 * An inter-corridor train takes over the onward path of the corridor it joins,
 * so the corridor's own train for that slot must not run the same stretch a few
 * seconds behind it. Any such train is short-turned at Alandur instead.
 */
function dedupeAtInterchange(runs: TrainRun[]): TrainRun[] {
  const through = runs.filter((r) => r.interCorridor);
  for (const t of through) {
    const k = t.stops.findIndex((s) => s.stationId === INTERCHANGE);
    if (k < 0 || !t.stops[k]!.nextLine) continue;
    const onward = t.stops[k]!.nextLine!;
    const onwardIndex = t.stops[k + 1]?.lineIndex;
    if (onwardIndex == null) continue;
    const at = t.stops[k]!.timeMin;

    for (const r of runs) {
      if (r === t || r.interCorridor) continue;
      const j = r.stops.findIndex((s) => s.stationId === INTERCHANGE);
      if (j < 0 || j >= r.stops.length - 1) continue;
      const nextStop = r.stops[j + 1]!;
      // Same track, same way out of Alandur, and running within one headway.
      if (nextStop.line !== onward || nextStop.lineIndex !== onwardIndex) continue;
      if (Math.abs(r.stops[j]!.timeMin - at) > MIN_HEADWAY_MIN) continue;
      r.stops = r.stops.slice(0, j + 1);
      const last = r.stops[r.stops.length - 1]!;
      delete last.rideSec;
      r.arriveMin = last.timeMin;
      r.destinationId = last.stationId;
      break;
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
