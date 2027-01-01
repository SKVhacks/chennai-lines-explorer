import { YELLOW_PATH, YELLOW_STATIONS, yellowPathIndex } from "./yellow";

/** Visual emphasis of the opened section; the timetable lives in yellow-service.ts. */
export const YELLOW_BRIGHT_FROM = "vadapalani";
export const YELLOW_BRIGHT_TO = "poonamallee-bypass";

export function isBrightYellowStation(stationId: string): boolean {
  const from = YELLOW_STATIONS.findIndex((station) => station.id === YELLOW_BRIGHT_FROM);
  const to = YELLOW_STATIONS.findIndex((station) => station.id === YELLOW_BRIGHT_TO);
  const index = YELLOW_STATIONS.findIndex((station) => station.id === stationId);
  return index >= from && index <= to;
}

/** Shared endpoints avoid gaps when the OSM alignment changes emphasis. */
export function yellowDisplaySections(showUpcomingRoutes = true) {
  const endpoints = [yellowPathIndex(YELLOW_BRIGHT_FROM), yellowPathIndex(YELLOW_BRIGHT_TO)].sort((a, b) => a - b);
  const from = endpoints[0] ?? 0;
  const to = endpoints[1] ?? 0;
  return [
    { emphasis: "faded", path: YELLOW_PATH.slice(0, from + 1) },
    { emphasis: "bright", path: YELLOW_PATH.slice(from, to + 1) },
    { emphasis: "faded", path: YELLOW_PATH.slice(to) },
  ].filter((section) => section.path.length >= 2 && (showUpcomingRoutes || section.emphasis === "bright"));
}