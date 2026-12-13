import type { DisplayLineId, MetroLine, Station } from "./types";
import { YELLOW_PATH, YELLOW_STATIONS } from "./yellow";
import { lineServiceSpan } from "./timetable";
import { YELLOW_SERVICE_ORDER, YELLOW_SERVICE_SEGMENTS } from "./yellow-service";
import {
  OSM_LINE_ORDER,
  OSM_SEGMENTS,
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
 * Train times come from a community-captured CMRL weekday timetable
 * (`timetable.generated.ts`): every train on the map is a real scheduled run
 * with its own station-by-station times.
 */
export const DATA_SOURCE_NOTE = {
  source:
    "OpenStreetMap metro routes (ODbL) + community-captured CMRL weekday timetable",
  lastUpdated: "2026-08",
};

export const STATIONS: Station[] = OSM_STATIONS.map<Station>((st) => ({
  id: st.id,
  code: st.code,
  name: st.name,
  lat: st.lat,
  lng: st.lng,
  lines: (st.id === "nandanam" || st.id === "vadapalani")
    ? [...st.lines, "yellow" as const] : st.lines,
  interchange: st.interchange || st.id === "nandanam" || st.id === "vadapalani",
})).concat(YELLOW_STATIONS.filter((station) => !OSM_STATIONS.some((existing) => existing.id === station.id)));

export const STATION_BY_ID: Record<string, Station> = Object.fromEntries(
  STATIONS.map((station) => [station.id, station]),
);

export const LINES: MetroLine[] = [
  {
    id: "blue",
    name: { en: "Blue Line", ta: "நீல வழித்தடம்" },
    colorVar: "--line-blue",
    hex: "#1e6fd9",
    stations: OSM_LINE_ORDER.blue,
    service: lineServiceSpan("blue"),
  },
  {
    id: "green",
    name: { en: "Green Line", ta: "பச்சை வழித்தடம்" },
    colorVar: "--line-green",
    hex: "#22a06b",
    stations: OSM_LINE_ORDER.green,
    service: lineServiceSpan("green"),
  },
  {
    id: "yellow",
    name: { en: "Yellow Line", ta: "மஞ்சள் வழித்தடம்" },
    colorVar: "--line-yellow",
    hex: "#e0aa00",
    // Only the stations trains actually call at (CMRL opened section).
    stations: YELLOW_SERVICE_ORDER,
    service: lineServiceSpan("yellow"),
  },
];

/** Corridors carrying scheduled service. */
export const SERVICE_LINES: MetroLine[] = LINES;

/** Map lines: the Yellow Line is drawn with its whole corridor, opened or not. */
export type MapMetroLine = Omit<MetroLine, "id" | "service"> & { id: DisplayLineId };
export const MAP_LINES: MapMetroLine[] = LINES.map((line) =>
  line.id === "yellow" ? { ...line, stations: YELLOW_STATIONS.map((station) => station.id) } : line,
);

const SERVICE_LINE_BY_ID: Record<string, MetroLine> = Object.fromEntries(
  LINES.map((line) => [line.id, line]),
);
const SEGMENTS: Record<string, [number, number][][]> = { ...OSM_SEGMENTS, yellow: YELLOW_SERVICE_SEGMENTS };

export const LINE_BY_ID: Record<string, MapMetroLine> = Object.fromEntries(
  MAP_LINES.map((line) => [line.id, line]),
);

export const INTERCHANGES = ["chennai-central", "alandur"];

export function lineStations(lineId: string) {
  return (LINE_BY_ID[lineId]?.stations ?? []).flatMap((id) => {
    const station = STATION_BY_ID[id];
    return station ? [station] : [];
  });
}

/** Real OSM track geometry for one forward segment, station -> station. */
export function segmentGeometry(lineId: string, index: number): [number, number][] {
  const segs = SEGMENTS[lineId]!;
  const seg = segs[Math.min(Math.max(index, 0), segs.length - 1)]!;
  return seg;
}

/** Full drawn path of a line, following the real alignment. */
export function linePath(lineId: string): [number, number][] {
  if (lineId === "yellow") return YELLOW_PATH;
  const segs = SEGMENTS[lineId]!;
  const out: [number, number][] = [];
  segs.forEach((seg, i) => out.push(...(i === 0 ? seg : seg.slice(1))));
  return out;
}

/** Station ids between two stops on a line, inclusive, in travel order. */
export function stationsBetween(lineId: string, fromId: string, toId: string): string[] {
  const ids = SERVICE_LINE_BY_ID[lineId]!.stations;
  const a = ids.indexOf(fromId);
  const b = ids.indexOf(toId);
  if (a < 0 || b < 0) return [];
  const slice = ids.slice(Math.min(a, b), Math.max(a, b) + 1);
  return a <= b ? slice : [...slice].reverse();
}

/** Real track geometry between two stops on a line, in travel order. */
export function pathBetween(lineId: string, fromId: string, toId: string): [number, number][] {
  const ids = SERVICE_LINE_BY_ID[lineId]!.stations;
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
