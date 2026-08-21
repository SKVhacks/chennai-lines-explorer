import {
  LINES,
  LINE_BY_ID,
  SERVICE_LINES,
  STATION_BY_ID,
  pathBetween,
  pointAlongSegment,
} from "./data";
import type {
  ActiveTrain,
  Arrival,
  DirectionIndex,
  JourneyLeg,
  JourneyPlan,
  LineId,
  MetroLine,
  ServiceWindow,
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
 * moving. The rest of the interval is spent standing at the station it just
 * left (20s scheduled dwell + slack), so trains visibly stop, hold, then run
 * quickly to the next platform, still arriving at the timetabled minute.
 */
const TRAVEL_FRACTION = 0.65;

interface Schedule {
  /** Arrival offset in seconds from the origin departure, per station. */
  arrive: number[];
  /** Departure offset in seconds from the origin departure, per station. */
  depart: number[];
}

/** Arrival/departure offsets (seconds from origin departure) for every stop. */
function buildSchedule(line: MetroLine, direction: DirectionIndex): Schedule {
  const segs = direction === 0 ? line.segmentSeconds : [...line.segmentSeconds].reverse();
  const arrive = [0];
  const depart = [0];
  for (let i = 0; i < segs.length; i++) {
    const a = depart[i]! + segs[i]!;
    arrive.push(a);
    depart.push(i === segs.length - 1 ? a : a + line.dwellSeconds);
  }
  return { arrive, depart };
}

const scheduleCache = new Map<string, Schedule>();
function schedule(line: MetroLine, direction: DirectionIndex) {
  const key = `${line.id}-${direction}`;
  let cached = scheduleCache.get(key);
  if (!cached) {
    cached = buildSchedule(line, direction);
    scheduleCache.set(key, cached);
  }
  return cached;
}

/** Total run time of one end-to-end trip, in seconds. */
export function runSeconds(line: MetroLine, direction: DirectionIndex = 0) {
  const arr = schedule(line, direction).arrive;
  return arr[arr.length - 1]!;
}


function windowsFor(line: MetroLine, sunday: boolean): ServiceWindow[] {
  return sunday ? line.service.sunday : line.service.weekday;
}

/** All terminus departure times (minutes from midnight) for a line/day. */
export function departureTimes(line: MetroLine, sunday: boolean): number[] {
  const out: number[] = [];
  const { firstDepartureMin, lastDepartureMin } = line.service;
  let t = firstDepartureMin;
  out.push(t);
  const windows = windowsFor(line, sunday);
  let guard = 0;
  while (t < lastDepartureMin && guard++ < 500) {
    const win = windows.find((w) => t >= w.fromMin && t < w.toMin) ?? windows[windows.length - 1]!;
    t += win.headwayMin;
    if (t <= lastDepartureMin) out.push(t);
  }
  return out;
}

const depCache = new Map<string, number[]>();
function departures(line: MetroLine, sunday: boolean) {
  const key = `${line.id}-${sunday ? "sun" : "wd"}`;
  let cached = depCache.get(key);
  if (!cached) {
    cached = departureTimes(line, sunday);
    depCache.set(key, cached);
  }
  return cached;
}

function orderedStations(line: MetroLine, direction: DirectionIndex) {
  const ids = direction === 0 ? line.stations : [...line.stations].reverse();
  return ids.map((id) => STATION_BY_ID[id]!);
}

export interface EngineOptions {
  nowMin: number;
  sunday: boolean;
  lines?: LineId[];
}

export function activeTrains({ nowMin, sunday, lines }: EngineOptions): ActiveTrain[] {
  const result: ActiveTrain[] = [];
  for (const line of SERVICE_LINES) {
    // Inter-corridor trains run across both corridors, so they stay visible as
    // long as either corridor is switched on.
    const visible =
      !lines ||
      lines.includes(line.id) ||
      (line.id === "inter" && (lines.includes("blue") || lines.includes("green")));
    if (!visible) continue;
    for (const direction of [0, 1] as DirectionIndex[]) {
      const { arrive, depart } = schedule(line, direction);
      const stations = orderedStations(line, direction);
      const total = arrive[arrive.length - 1]!;
      for (const dep of departures(line, sunday)) {
        const elapsed = (nowMin - dep) * 60;
        if (elapsed < 0 || elapsed > total) continue;
        let index = stations.length - 1;
        let atStation = true;
        let progress = 0;
        for (let i = 0; i < stations.length - 1; i++) {
          const departFrom = depart[i]!;
          const arriveNext = arrive[i + 1]!;
          if (elapsed >= arriveNext) continue;
          index = i;
          // Hold at the platform, then run the segment in the last
          // TRAVEL_FRACTION of the interval so movement looks brisk.
          const window = Math.max(1, arriveNext - departFrom);
          const runSpan = window * TRAVEL_FRACTION;
          const runStart = arriveNext - runSpan;
          if (elapsed <= runStart) {
            atStation = true;
          } else {
            atStation = false;
            progress = (elapsed - runStart) / runSpan;
          }
          break;
        }
        const p = atStation ? 0 : Math.min(1, Math.max(0, progress));

        // Map the direction-ordered segment back to a forward segment index so
        // the train follows the real track geometry.
        const segIndex =
          direction === 0
            ? Math.min(index, stations.length - 2)
            : stations.length - 2 - Math.min(index, stations.length - 2);
        const pos = pointAlongSegment(line.id, segIndex, direction === 0 ? p : 1 - p);
        result.push({
          id: `${line.id}-${direction}-${dep}`,
          line: line.id,
          direction,
          departureMin: dep,
          fromIndex: index,
          toIndex: Math.min(index + 1, stations.length - 1),
          progress: p,
          atStation,
          lat: pos.lat,
          lng: pos.lng,
          bearing: direction === 0 ? pos.bearing : pos.bearing + 180,
          destinationId: stations[stations.length - 1]!.id,
          nextStationId: stations[Math.min(index + 1, stations.length - 1)]!.id,
          currentStationId: stations[index]!.id,
        });
      }
    }
  }
  return result;
}

export interface JourneyTrain {
  line: LineId;
  direction: DirectionIndex;
  destinationId: string;
  boardMin: number;
  etaSeconds: number;
}

export function upcomingJourneyTrains(
  fromId: string,
  toId: string,
  nowMin: number,
  sunday: boolean,
  limit = 2,
): JourneyTrain[] {
  if (fromId === toId) return [];
  const plan = planJourney(fromId, toId, nowMin, sunday);
  if (!plan) return [];
  const firstLeg = plan.legs[0];
  if (!firstLeg) return [];
  const line = LINE_BY_ID[firstLeg.line]!;
  const direction = firstLeg.direction;
  const stations = orderedStations(line, direction);
  const { depart } = schedule(line, direction);
  const fromIdx = stations.findIndex((st) => st.id === firstLeg.fromId);
  if (fromIdx < 0) return [];
  const boardOffset = depart[fromIdx]! / 60;
  const destinationId = stations[stations.length - 1]!.id;

  return departures(line, sunday)
    .map((dep) => ({
      line: line.id,
      direction,
      destinationId,
      boardMin: dep + boardOffset,
      etaSeconds: Math.max(0, Math.round((dep + boardOffset - nowMin) * 60)),
    }))
    .filter((t) => t.boardMin >= nowMin - 0.2)
    .slice(0, limit);
}

export function nextArrivals(
  stationId: string,
  nowMin: number,
  sunday: boolean,
  limit = 3,
): Arrival[] {
  const station = STATION_BY_ID[stationId];
  if (!station) return [];
  const out: Arrival[] = [];
  for (const line of SERVICE_LINES.filter((l) => l.stations.includes(stationId))) {
    for (const direction of [0, 1] as DirectionIndex[]) {
      const stations = orderedStations(line, direction);
      const idx = stations.findIndex((st) => st.id === stationId);
      if (idx < 0 || idx === stations.length - 1) continue;
      const { arrive } = schedule(line, direction);
      const offsetMin = arrive[idx]! / 60;

      const upcoming = departures(line, sunday)
        .map((dep) => dep + offsetMin)
        .filter((time) => time >= nowMin - 0.2)
        .slice(0, limit);
      for (const time of upcoming) {
        out.push({
          line: line.id,
          direction,
          destinationId: stations[stations.length - 1]!.id,
          timeMin: time,
          etaSeconds: Math.max(0, Math.round((time - nowMin) * 60)),
        });
      }
    }
  }
  return out.sort((a, b) => a.timeMin - b.timeMin);
}

export function serviceStatus(nowMin: number, sunday: boolean) {
  const running = activeTrains({ nowMin, sunday }).length;
  if (running > 0) return { open: true as const, running, nextFirstMin: null };
  const firsts = LINES.map((line) => line.service.firstDepartureMin);
  const nextFirst = Math.min(...firsts);
  return { open: false as const, running: 0, nextFirstMin: nextFirst };
}

/** Direction on `line` needed to travel fromId -> toId, or null if impossible. */
function directionFor(line: MetroLine, fromId: string, toId: string): DirectionIndex | null {
  const a = line.stations.indexOf(fromId);
  const b = line.stations.indexOf(toId);
  if (a < 0 || b < 0 || a === b) return null;
  return a < b ? 0 : 1;
}

function legOnLine(
  line: MetroLine,
  fromId: string,
  toId: string,
  earliestMin: number,
  sunday: boolean,
): JourneyLeg | null {
  const direction = directionFor(line, fromId, toId);
  if (direction === null) return null;
  const stations = orderedStations(line, direction);
  const fromIdx = stations.findIndex((st) => st.id === fromId);
  const toIdx = stations.findIndex((st) => st.id === toId);
  const { arrive, depart } = schedule(line, direction);
  const boardOffset = depart[fromIdx]! / 60;
  const alightOffset = arrive[toIdx]! / 60;

  const dep = departures(line, sunday).find((d) => d + boardOffset >= earliestMin);
  if (dep === undefined) return null;
  return {
    line: line.id,
    fromId,
    toId,
    boardMin: dep + boardOffset,
    alightMin: dep + alightOffset,
    stops: toIdx - fromIdx,
    direction,
  };
}

const INTERCHANGE_IDS = ["chennai-central", "alandur"];

export function planJourney(
  fromId: string,
  toId: string,
  nowMin: number,
  sunday: boolean,
): JourneyPlan | null {
  if (fromId === toId) return null;
  const from = STATION_BY_ID[fromId];
  const to = STATION_BY_ID[toId];
  if (!from || !to) return null;

  const candidates: JourneyPlan[] = [];

  // Every service that stops at a station, including inter-corridor through trains.
  const servingLines = (id: string) => SERVICE_LINES.filter((l) => l.stations.includes(id));
  const fromLines = servingLines(fromId);
  const toLines = servingLines(toId);

  // Direct trips on a shared service (a through train counts as direct).
  for (const line of fromLines) {
    if (!line.stations.includes(toId)) continue;
    const leg = legOnLine(line, fromId, toId, nowMin, sunday);
    if (leg) {
      candidates.push({
        legs: [leg],
        departMin: leg.boardMin,
        arriveMin: leg.alightMin,
        totalMinutes: Math.round(leg.alightMin - nowMin),
      });
    }
  }

  // One interchange.
  for (const hub of INTERCHANGE_IDS) {
    if (hub === fromId || hub === toId) continue;
    for (const firstLine of fromLines) {
      if (!firstLine.stations.includes(hub)) continue;
      const legA = legOnLine(firstLine, fromId, hub, nowMin, sunday);
      if (!legA) continue;
      for (const secondLine of toLines) {
        if (secondLine.id === firstLine.id) continue;
        if (!secondLine.stations.includes(hub)) continue;
        const legB = legOnLine(secondLine, hub, toId, legA.alightMin + 3, sunday);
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
  return candidates.sort(
    (a, b) => a.arriveMin - b.arriveMin || a.legs.length - b.legs.length,
  )[0]!;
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

/** CMRL single-journey token fare slabs (indicative, in rupees). */
const FARE_SLABS: [number, number][] = [
  [2, 10],
  [5, 20],
  [8, 30],
  [12, 40],
  [16, 50],
  [21, 60],
  [26, 70],
];

/** Estimated single-journey fare for a planned trip, in rupees. */
export function journeyFare(legs: JourneyLeg[]): number {
  const km = journeyDistanceKm(legs);
  for (const [maxKm, fare] of FARE_SLABS) if (km <= maxKm) return fare;
  return 80;
}
