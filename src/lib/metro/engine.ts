import { LINES, LINE_BY_ID, STATION_BY_ID, pathBetween, pointAlongSegment } from "./data";
import { platformFor } from "./platforms";
import {
  lineServiceSpan,
  runsCallingAt,
  sameCorridorSpan,
  trainRuns,
  type TrainRun,
} from "./timetable";
import type {
  ActiveTrain,
  Arrival,
  DirectionIndex,
  JourneyLeg,
  JourneyPlan,
  LineId,
} from "./types";

export const MINUTES_IN_DAY = 24 * 60;

/** Current time in Chennai (IST) expressed as minutes-from-midnight, fractional. */
export function istNowMinutes(date = new Date()): number {
  const istMs = date.getTime() + 5.5 * 3600 * 1000;
  const ist = new Date(istMs);
  return (
    ist.getUTCHours() * 60 +
    ist.getUTCMinutes() +
    ist.getUTCSeconds() / 60 +
    ist.getUTCMilliseconds() / 60000
  );
}

export function istDayOfWeek(date = new Date()): number {
  const ist = new Date(date.getTime() + 5.5 * 3600 * 1000);
  return ist.getUTCDay();
}

export function isSunday(date = new Date()): boolean {
  return istDayOfWeek(date) === 0;
}

export function formatMinutes(min: number, use24h: boolean): string {
  const total = ((Math.floor(min) % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (use24h) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatClock(min: number, use24h: boolean): string {
  const total = ((min % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  const h = Math.floor(total / 60);
  const m = Math.floor(total % 60);
  const s = Math.floor((total * 60) % 60);
  const hh = use24h ? h : h % 12 === 0 ? 12 : h % 12;
  const base = `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return use24h ? base : `${base} ${h >= 12 ? "PM" : "AM"}`;
}

/**
 * Fraction of each station-to-station interval the train spends actually
 * moving. The rest is spent standing at the station it just left, so trains
 * visibly stop, hold, then run to the next platform, still arriving at the
 * timetabled minute.
 */
const TRAVEL_FRACTION = 0.65;

export interface EngineOptions {
  nowMin: number;
  /** Kept for API compatibility; the captured timetable is weekday-only. */
  sunday: boolean;
  lines?: LineId[];
}

/** Scheduled minutes shifted so a run spanning midnight still matches "now". */
function elapsedWithin(run: TrainRun, nowMin: number): number | null {
  for (const shift of [0, MINUTES_IN_DAY]) {
    const now = nowMin + shift;
    if (now >= run.departMin && now <= run.arriveMin) return now;
  }
  return null;
}

export function activeTrains({ nowMin, lines }: EngineOptions): ActiveTrain[] {
  const result: ActiveTrain[] = [];
  for (const run of trainRuns()) {
    // Inter-corridor runs travel on both corridors, so keep them when either
    // corridor is visible; the segment check below decides the drawn colour.
    if (lines && !run.stops.some((s) => lines.includes(s.line))) continue;
    const now = elapsedWithin(run, nowMin);
    if (now === null) continue;

    const stops = run.stops;
    let index = stops.length - 1;
    let atStation = true;
    let progress = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      const arriveNext = stops[i + 1]!.timeMin;
      if (now >= arriveNext) continue;
      index = i;
      const window = Math.max(0.5, arriveNext - stops[i]!.timeMin);
      const ride = stops[i]!.rideSec;
      const runSpan = ride != null ? Math.min(window, ride / 60) : window * TRAVEL_FRACTION;
      const runStart = arriveNext - runSpan;
      if (now <= runStart) {
        atStation = true;
      } else {
        atStation = false;
        progress = (now - runStart) / runSpan;
      }
      break;
    }

    const p = atStation ? 0 : Math.min(1, Math.max(0, progress));
    const fromStop = stops[Math.min(index, stops.length - 2)]!;
    const nextStop = stops[Math.min(index + 1, stops.length - 1)]!;
    // Inter-corridor trains switch line mid-run, so the segment is described by
    // the stop the train just left, not by the run's originating corridor.
    const segLine = fromStop.nextLine ?? fromStop.line;
    if (lines && !lines.includes(segLine)) continue;
    const fromIdx = fromStop.nextLineIndex ?? fromStop.lineIndex;
    const toIdx = nextStop.lineIndex;
    const forward = toIdx > fromIdx;
    const segIndex = Math.min(fromIdx, toIdx);
    const pos = pointAlongSegment(segLine, segIndex, forward ? p : 1 - p);

    result.push({
      id: run.id,
      line: run.line,
      currentLine: segLine,
      interCorridor: run.interCorridor === true,
      direction: run.direction,
      departureMin: run.departMin,
      fromIndex: index,
      toIndex: Math.min(index + 1, stops.length - 1),
      progress: p,
      atStation,
      lat: pos.lat,
      lng: pos.lng,
      bearing: forward ? pos.bearing : pos.bearing + 180,
      destinationId: run.destinationId,
      nextStationId: nextStop.stationId,
      currentStationId: stops[index]!.stationId,
      platform: platformFor(stops[index]!.stationId, run.destinationId),
    });
  }
  return result;
}

export interface JourneyTrain {
  line: LineId;
  direction: DirectionIndex;
  destinationId: string;
  boardMin: number;
  etaSeconds: number;
  platform: number | null;
  /** True when the run switches corridor at the interchange. */
  interCorridor: boolean;
}

/** Next trains that actually serve the fromId -> toId leg of a planned trip. */
export function upcomingJourneyTrains(
  fromId: string,
  toId: string,
  nowMin: number,
  sunday: boolean,
  limit = 2,
): JourneyTrain[] {
  if (fromId === toId) return [];
  const plan = planJourney(fromId, toId, nowMin, sunday);
  const leg = plan?.legs[0];
  if (!leg) return [];

  const out: JourneyTrain[] = [];
  for (const run of runsCallingAt(leg.fromId)) {
    if (run.line !== leg.line) continue;
    const bi = run.stops.findIndex((s) => s.stationId === leg.fromId);
    const ai = run.stops.findIndex((s) => s.stationId === leg.toId);
    if (bi < 0 || ai < 0 || !sameCorridorSpan(run, bi, ai)) continue;
    const board = run.stops[bi]!;
    const alight = run.stops[ai]!;
    if (alight.timeMin <= board.timeMin) continue;
    if (board.timeMin < nowMin - 0.2) continue;
    out.push({
      line: run.line,
      direction: run.direction,
      destinationId: run.destinationId,
      boardMin: board.timeMin,
      etaSeconds: Math.max(0, Math.round((board.timeMin - nowMin) * 60)),
      platform: platformFor(leg.fromId, run.destinationId),
      interCorridor: run.interCorridor === true,
    });
  }
  return out.sort((a, b) => a.boardMin - b.boardMin).slice(0, limit);
}

export function nextArrivals(
  stationId: string,
  nowMin: number,
  _sunday: boolean,
  limit = 3,
): Arrival[] {
  if (!STATION_BY_ID[stationId]) return [];
  const perDirection = new Map<string, Arrival[]>();

  for (const run of runsCallingAt(stationId)) {
    const stop = run.stops.find((s) => s.stationId === stationId);
    if (!stop) continue;
    // A train terminating here carries nobody onward.
    if (stop.stationId === run.destinationId) continue;
    if (stop.timeMin < nowMin - 0.2) continue;
    const key = `${run.line}-${run.direction}-${run.destinationId}`;
    const list = perDirection.get(key) ?? [];
    if (list.length >= limit) continue;
    list.push({
      line: run.line,
      direction: run.direction,
      destinationId: run.destinationId,
      timeMin: stop.timeMin,
      etaSeconds: Math.max(0, Math.round((stop.timeMin - nowMin) * 60)),
      platform: platformFor(stationId, run.destinationId),
      interCorridor: run.interCorridor === true,
    });
    perDirection.set(key, list);
  }

  return [...perDirection.values()].flat().sort((a, b) => a.timeMin - b.timeMin);
}

export function serviceStatus(nowMin: number, sunday: boolean) {
  const running = activeTrains({ nowMin, sunday }).length;
  if (running > 0) return { open: true as const, running, nextFirstMin: null };
  const nextFirst = Math.min(...LINES.map((line) => line.service.firstDepartureMin));
  return { open: false as const, running: 0, nextFirstMin: nextFirst };
}

/** Last terminus departure of the service day, minutes from midnight. */
export function lastDepartureMin(): number {
  return Math.max(...LINES.map((line) => lineServiceSpan(line.id).lastDepartureMin));
}

/** Earliest real train on `line` that runs fromId -> toId after `earliestMin`. */
function legOnLine(
  lineId: LineId,
  fromId: string,
  toId: string,
  earliestMin: number,
): JourneyLeg | null {
  let best: JourneyLeg | null = null;
  for (const run of runsCallingAt(fromId)) {
    if (run.line !== lineId) continue;
    const bi = run.stops.findIndex((s) => s.stationId === fromId);
    const ai = run.stops.findIndex((s) => s.stationId === toId);
    if (bi < 0 || ai < 0 || !sameCorridorSpan(run, bi, ai)) continue;
    const board = run.stops[bi]!;
    const alight = run.stops[ai]!;
    if (alight.timeMin <= board.timeMin) continue;
    if (board.timeMin < earliestMin) continue;
    if (best && board.timeMin >= best.boardMin) continue;
    const span = run.stops.slice(Math.min(bi, ai), Math.max(bi, ai) + 1);
    const ordered = bi <= ai ? span : [...span].reverse();
    best = {
      line: run.line,
      fromId,
      toId,
      boardMin: board.timeMin,
      alightMin: alight.timeMin,
      stops: Math.abs(alight.lineIndex - board.lineIndex),
      direction: run.direction,
      platform: platformFor(fromId, run.destinationId),
      destinationId: run.destinationId,
      path: ordered.map((s) => ({ stationId: s.stationId, timeMin: s.timeMin })),
    };
  }
  return best;
}

/**
 * Earliest single inter-corridor train covering fromId -> toId across corridors,
 * so a through service is never presented as a change of line.
 */
function throughLeg(fromId: string, toId: string, earliestMin: number): JourneyLeg | null {
  let best: JourneyLeg | null = null;
  for (const run of runsCallingAt(fromId)) {
    if (!run.interCorridor) continue;
    const bi = run.stops.findIndex((s) => s.stationId === fromId);
    const ai = run.stops.findIndex((s) => s.stationId === toId);
    if (bi < 0 || ai < 0 || bi >= ai) continue;
    const board = run.stops[bi]!;
    const alight = run.stops[ai]!;
    if (alight.timeMin <= board.timeMin || board.timeMin < earliestMin) continue;
    if (best && board.timeMin >= best.boardMin) continue;
    const span = run.stops.slice(bi, ai + 1);
    const swap = span.find((s) => s.nextLine && s.nextLine !== s.line);
    if (!swap) continue;
    best = {
      line: swap.line,
      fromId,
      toId,
      boardMin: board.timeMin,
      alightMin: alight.timeMin,
      stops: span.length - 1,
      direction: run.direction,
      platform: platformFor(fromId, run.destinationId),
      destinationId: run.destinationId,
      path: span.map((s) => ({ stationId: s.stationId, timeMin: s.timeMin })),
      interCorridor: true,
      switchAt: swap.stationId,
      throughLine: swap.nextLine!,
    };
  }
  return best;
}

const INTERCHANGE_IDS = ["chennai-central", "alandur"];

export function planJourney(
  fromId: string,
  toId: string,
  nowMin: number,
  _sunday: boolean,
): JourneyPlan | null {
  if (fromId === toId) return null;
  const from = STATION_BY_ID[fromId];
  const to = STATION_BY_ID[toId];
  if (!from || !to) return null;

  const candidates: JourneyPlan[] = [];
  const linesAt = (id: string) => LINES.filter((l) => l.stations.includes(id));
  const fromLines = linesAt(fromId);
  const toLines = linesAt(toId);

  // Direct trips on a shared corridor.
  for (const line of fromLines) {
    if (!line.stations.includes(toId)) continue;
    const leg = legOnLine(line.id, fromId, toId, nowMin);
    if (leg) {
      candidates.push({
        legs: [leg],
        departMin: leg.boardMin,
        arriveMin: leg.alightMin,
        totalMinutes: Math.round(leg.alightMin - nowMin),
      });
    }
  }

  // A single inter-corridor train covering both corridors: no change required.
  const through = throughLeg(fromId, toId, nowMin);
  if (through) {
    candidates.push({
      legs: [through],
      departMin: through.boardMin,
      arriveMin: through.alightMin,
      totalMinutes: Math.round(through.alightMin - nowMin),
    });
  }

  // One interchange.
  for (const hub of INTERCHANGE_IDS) {
    if (hub === fromId || hub === toId) continue;
    for (const firstLine of fromLines) {
      if (!firstLine.stations.includes(hub)) continue;
      const legA = legOnLine(firstLine.id, fromId, hub, nowMin);
      if (!legA) continue;
      for (const secondLine of toLines) {
        if (secondLine.id === firstLine.id) continue;
        if (!secondLine.stations.includes(hub)) continue;
        const legB = legOnLine(secondLine.id, hub, toId, legA.alightMin + 3);
        if (!legB) continue;
        candidates.push({
          legs: [legA, legB],
          departMin: legA.boardMin,
          arriveMin: legB.alightMin,
          totalMinutes: Math.round(legB.alightMin - nowMin),
        });
      }
    }
  }

  if (!candidates.length) return null;
  return candidates.sort((a, b) => a.arriveMin - b.arriveMin || a.legs.length - b.legs.length)[0]!;
}

/** Great-circle distance in kilometres. */
function haversineKm(a: [number, number], b: [number, number]) {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Track distance of a planned trip, in kilometres. */
export function journeyDistanceKm(legs: JourneyLeg[]): number {
  let km = 0;
  for (const leg of legs) {
    const path = pathBetween(leg.line, leg.fromId, leg.toId);
    for (let i = 1; i < path.length; i += 1) km += haversineKm(path[i - 1]!, path[i]!);
  }
  return km;
}

/**
 * CMRL single-journey token fare slabs (published chart): 0-2 km ₹10,
 * 2-5 km ₹20, 5-12 km ₹30, 12-21 km ₹40, above 21 km ₹50 (network maximum).
 */
const FARE_SLABS: [number, number][] = [
  [2, 10],
  [5, 20],
  [12, 30],
  [21, 40],
];

/** Estimated single-journey fare for a planned trip, in rupees. */
export function journeyFare(legs: JourneyLeg[]): number {
  const km = journeyDistanceKm(legs);
  for (const [maxKm, fare] of FARE_SLABS) if (km <= maxKm) return fare;
  return 50;
}

export { LINE_BY_ID };
