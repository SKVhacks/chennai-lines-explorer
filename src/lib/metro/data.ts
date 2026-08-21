import type { MetroLine, Station } from "./types";
import {
  OSM_LINE_ORDER,
  OSM_SEGMENTS,
  OSM_SEGMENT_METRES,
  OSM_STATIONS,
} from "./network.generated";

/**
 * Chennai Metro (CMRL) Phase 1 network.
 *
 * Stations and track geometry come straight from OpenStreetMap's own metro
 * data (route relations 8037595 / 8037605), i.e. the same alignment the base
 * map draws, so the route follows every real curve instead of straight
 * station-to-station lines. See `network.generated.ts`.
 *
 * Timings are simulated from the CMRL published timetable (first/last train +
 * headways); running times are derived from the real OSM track length.
 */
export const DATA_SOURCE_NOTE = {
  source: "OpenStreetMap metro routes (ODbL) + CMRL published timetable",
  lastUpdated: "2026-08",
};

export const STATIONS: Station[] = OSM_STATIONS.map((st) => ({
  id: st.id,
  code: st.code,
  name: st.name,
  lat: st.lat,
  lng: st.lng,
  lines: st.lines,
  interchange: st.interchange,
}));

export const STATION_BY_ID: Record<string, Station> = Object.fromEntries(
  STATIONS.map((station) => [station.id, station]),
);

/** Average line speed used to turn real track length into running time (m/s). */
const LINE_SPEED_MPS = 12.5;
/** Fixed penalty per segment for braking + acceleration, seconds. */
const STOP_PENALTY_SECONDS = 8;

function secondsFromMetres(list: number[]) {
  return list.map((m) => Math.max(45, Math.round(m / LINE_SPEED_MPS) + STOP_PENALTY_SECONDS));
}

function segmentSecondsFor(lineId: "blue" | "green") {
  return secondsFromMetres(OSM_SEGMENT_METRES[lineId]);
}

const weekday = [
  { fromMin: 5 * 60, toMin: 8 * 60, headwayMin: 8 },
  { fromMin: 8 * 60, toMin: 11 * 60, headwayMin: 5 },
  { fromMin: 11 * 60, toMin: 17 * 60, headwayMin: 7 },
  { fromMin: 17 * 60, toMin: 21 * 60, headwayMin: 5 },
  { fromMin: 21 * 60, toMin: 23 * 60 + 30, headwayMin: 10 },
];

const sunday = [
  { fromMin: 5 * 60, toMin: 9 * 60, headwayMin: 12 },
  { fromMin: 9 * 60, toMin: 21 * 60, headwayMin: 10 },
  { fromMin: 21 * 60, toMin: 23 * 60 + 30, headwayMin: 12 },
];

export const LINES: MetroLine[] = [
  {
    id: "blue",
    name: { en: "Blue Line", ta: "நீல வழித்தடம்" },
    colorVar: "--line-blue",
    hex: "#1e6fd9",
    stations: OSM_LINE_ORDER.blue,
    segmentSeconds: segmentSecondsFor("blue"),
    dwellSeconds: 20,
    service: {
      firstDepartureMin: 4 * 60 + 40,
      lastDepartureMin: 22 * 60 + 45,
      weekday,
      sunday,
    },
  },
  {
    id: "green",
    name: { en: "Green Line", ta: "பச்சை வழித்தடம்" },
    colorVar: "--line-green",
    hex: "#22a06b",
    stations: OSM_LINE_ORDER.green,
    segmentSeconds: segmentSecondsFor("green"),
    dwellSeconds: 20,
    service: {
      firstDepartureMin: 4 * 60 + 45,
      lastDepartureMin: 22 * 60 + 40,
      weekday,
      sunday,
    },
  },
];

/**
 * Inter-corridor service: CMRL runs through trains between the Airport (Blue
 * corridor) and Puratchi Thalaivar Dr. M.G.R. Central (Green corridor), changing
 * corridor at Alandur. The stop list below stitches the two corridors together
 * so these trains appear on the map running Blue then Green.
 */
const INTER_STATION_IDS: string[] = (() => {
  const blue = OSM_LINE_ORDER.blue;
  const green = OSM_LINE_ORDER.green;
  const blueLeg = blue
    .slice(blue.indexOf("alandur"), blue.indexOf("airport") + 1)
    .reverse(); // airport -> alandur
  const greenLeg = green.slice(0, green.indexOf("alandur")).reverse(); // -> chennai-central
  return [...blueLeg, ...greenLeg];
})();

/** Which base corridor carries a given inter-corridor segment. */
function baseLineFor(a: string, b: string): "blue" | "green" {
  const blue = OSM_LINE_ORDER.blue;
  return blue.includes(a) && blue.includes(b) ? "blue" : "green";
}

let interSegmentsCache: [number, number][][] | null = null;
function interSegments(): [number, number][][] {
  if (!interSegmentsCache) {
    interSegmentsCache = INTER_STATION_IDS.slice(1).map((to, i) => {
      const from = INTER_STATION_IDS[i]!;
      const path = pathBetween(baseLineFor(from, to), from, to);
      return path.length > 1
        ? path
        : [
            [STATION_BY_ID[from]!.lat, STATION_BY_ID[from]!.lng],
            [STATION_BY_ID[to]!.lat, STATION_BY_ID[to]!.lng],
          ];
    });
  }
  return interSegmentsCache;
}

function interSegmentSeconds() {
  return secondsFromMetres(
    interSegments().map((seg) =>
      seg.slice(1).reduce((sum, p, i) => sum + metres(seg[i]!, p), 0),
    ),
  );
}

export const INTER_LINE: MetroLine = {
  id: "inter",
  name: { en: "Inter-Corridor", ta: "இணைப்பு வழித்தடம்" },
  colorVar: "--line-inter",
  hex: "#38bdf8",
  stations: INTER_STATION_IDS,
  get segmentSeconds() {
    return interSegmentSeconds();
  },
  dwellSeconds: 20,
  service: {
    firstDepartureMin: 5 * 60,
    lastDepartureMin: 22 * 60 + 30,
    weekday: [
      { fromMin: 5 * 60, toMin: 8 * 60, headwayMin: 15 },
      { fromMin: 8 * 60, toMin: 21 * 60, headwayMin: 12 },
      { fromMin: 21 * 60, toMin: 23 * 60, headwayMin: 15 },
    ],
    sunday: [{ fromMin: 5 * 60, toMin: 23 * 60, headwayMin: 15 }],
  },
} as MetroLine;

/** Corridors drawn on the map plus the through service that runs across them. */
export const SERVICE_LINES: MetroLine[] = [...LINES, INTER_LINE];

export const LINE_BY_ID: Record<string, MetroLine> = Object.fromEntries(
  SERVICE_LINES.map((line) => [line.id, line]),
);

export const INTERCHANGES = ["chennai-central", "alandur"];

export function lineStations(lineId: string) {
  return LINE_BY_ID[lineId]!.stations.map((id) => STATION_BY_ID[id]!);
}

/** Real OSM track geometry for one forward segment, station -> station. */
export function segmentGeometry(lineId: string, index: number): [number, number][] {
  const segs = lineId === "inter" ? interSegments() : OSM_SEGMENTS[lineId as "blue" | "green"];
  const seg = segs[Math.min(Math.max(index, 0), segs.length - 1)]!;
  return seg;
}

/** Full drawn path of a line, following the real alignment. */
export function linePath(lineId: string): [number, number][] {
  const segs = lineId === "inter" ? interSegments() : OSM_SEGMENTS[lineId as "blue" | "green"];
  const out: [number, number][] = [];
  segs.forEach((seg, i) => out.push(...(i === 0 ? seg : seg.slice(1))));
  return out;
}

/** Station ids between two stops on a line, inclusive, in travel order. */
export function stationsBetween(lineId: string, fromId: string, toId: string): string[] {
  const ids = LINE_BY_ID[lineId]!.stations;
  const a = ids.indexOf(fromId);
  const b = ids.indexOf(toId);
  if (a < 0 || b < 0) return [];
  const slice = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
  return a <= b ? slice : [...slice].reverse();
}

/** Real track geometry between two stops on a line, in travel order. */
export function pathBetween(lineId: string, fromId: string, toId: string): [number, number][] {
  const ids = LINE_BY_ID[lineId]!.stations;
  const a = ids.indexOf(fromId);
  const b = ids.indexOf(toId);
  if (a < 0 || b < 0 || a === b) return [];
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const out: [number, number][] = [];
  for (let i = lo; i < hi; i++) {
    const seg = segmentGeometry(lineId, i);
    out.push(...(out.length ? seg.slice(1) : seg));
  }
  return a <= b ? out : [...out].reverse();
}

function metres(a: [number, number], b: [number, number]) {
  const dy = (b[0] - a[0]) * 111_320;
  const dx = (b[1] - a[1]) * 111_320 * Math.cos((a[0] * Math.PI) / 180);
  return Math.hypot(dx, dy);
}

/**
 * Position of a train that is `progress` (0..1) of the way through forward
 * segment `index`, measured along the real track geometry.
 */
export function pointAlongSegment(lineId: string, index: number, progress: number) {
  const pts = segmentGeometry(lineId, index);
  const lengths = pts.slice(1).map((p, i) => metres(pts[i]!, p));
  const total = lengths.reduce((a, b) => a + b, 0) || 1;
  let target = Math.min(1, Math.max(0, progress)) * total;
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i]!;
    if (target <= len || i === lengths.length - 1) {
      const f = len === 0 ? 0 : Math.min(1, target / len);
      const a = pts[i]!;
      const b = pts[i + 1]!;
      const dy = b[0] - a[0];
      const dx = (b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180);
      return {
        lat: a[0] + (b[0] - a[0]) * f,
        lng: a[1] + (b[1] - a[1]) * f,
        bearing: (Math.atan2(dx, dy) * 180) / Math.PI,
      };
    }
    target -= len;
  }
  const last = pts[pts.length - 1]!;
  return { lat: last[0], lng: last[1], bearing: 0 };
}
