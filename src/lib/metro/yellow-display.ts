import { YELLOW_PATH, YELLOW_STATIONS } from "./yellow";

/** Visual emphasis only; this does not declare a timetable or service. */
export const YELLOW_BRIGHT_FROM = "vadapalani";
export const YELLOW_BRIGHT_TO = "porur-junction";

export function isBrightYellowStation(stationId: string): boolean {
  const from = YELLOW_STATIONS.findIndex((station) => station.id === YELLOW_BRIGHT_FROM);
  const to = YELLOW_STATIONS.findIndex((station) => station.id === YELLOW_BRIGHT_TO);
  const index = YELLOW_STATIONS.findIndex((station) => station.id === stationId);
  return index >= from && index <= to;
}

function nearestPathIndex(stationId: string): number {
  const station = YELLOW_STATIONS.find((item) => item.id === stationId);
  if (!station) throw new Error(`Missing Yellow Line endpoint: ${stationId}`);
  let nearest = 0;
  let distance = Infinity;
  YELLOW_PATH.forEach(([lat, lng], index) => {
    const squared = (lat - station.lat) ** 2 + ((lng - station.lng) * Math.cos(station.lat * Math.PI / 180)) ** 2;
    if (squared < distance) {
      nearest = index;
      distance = squared;
    }
  });
  return nearest;
}

/** Shared endpoints avoid gaps when the OSM alignment changes emphasis. */
export function yellowDisplaySections() {
  const endpoints = [nearestPathIndex(YELLOW_BRIGHT_FROM), nearestPathIndex(YELLOW_BRIGHT_TO)].sort((a, b) => a - b);
  const from = endpoints[0] ?? 0;
  const to = endpoints[1] ?? 0;
  return [
    { emphasis: "faded", path: YELLOW_PATH.slice(0, from + 1) },
    { emphasis: "bright", path: YELLOW_PATH.slice(from, to + 1) },
    { emphasis: "faded", path: YELLOW_PATH.slice(to) },
  ].filter((section) => section.path.length >= 2);
}