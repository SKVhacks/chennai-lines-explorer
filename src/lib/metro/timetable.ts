import { OSM_LINE_ORDER } from "./network.generated";
import { DWELL_SECONDS, HOP_SOURCE, hopSeconds } from "./hoptimes.generated";
import { TIMETABLE, TIMETABLE_SOURCE } from "./timetable.generated";
import type { DirectionIndex, LineId } from "./types";

export { TIMETABLE_SOURCE, HOP_SOURCE };

export interface TrainStop {
  stationId: string;
  /** Index of this stop in the full line order (forward). */
  lineIndex: number;
  /** Scheduled minute from midnight (IST). May exceed 1440 for post-midnight. */
  timeMin: number;
  /** Running seconds from this stop to the next one (dwell excluded). */
  rideSec?: number;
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
}

function build(): TrainRun[] {
  const runs: TrainRun[] = [];
  TIMETABLE.forEach((row, rowIndex) => {
    const [code, direction, startIndex, departMin, offsets] = row;
    const line: Exclude<LineId, "inter"> = code === "b" ? "blue" : "green";
    const order = OSM_LINE_ORDER[line];
    const len = order.length;
    const scheduled = [departMin, ...offsets.map((o) => departMin + o)];
    const ids = scheduled.map((_, i) => {
      const dirIndex = startIndex + i;
      const lineIndex = direction === 0 ? dirIndex : len - 1 - dirIndex;
      return { stationId: order[lineIndex]!, lineIndex };
    });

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
        const fallbackMin = Math.max(0.5, scheduled[i + 1]! - scheduled[i]!);
        rideSec = google ?? Math.round(fallbackMin * 60 * 0.8);
      }
      stops.push(rideSec == null ? { ...ids[i]! , timeMin } : { ...ids[i]!, timeMin, rideSec });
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
    });
  });
  return runs;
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
