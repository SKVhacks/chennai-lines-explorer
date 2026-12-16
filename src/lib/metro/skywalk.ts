/** Vadapalani pedestrian bridge, OpenStreetMap way 1558764580.
 * https://www.openstreetmap.org/way/1558764580
 * © OpenStreetMap contributors, ODbL. Retrieved 2026-12-16.
 * Walking geometry only: never used for train movement or ride times.
 */
export const VADAPALANI_SKYWALK: [number, number][] = [
  [13.0507803, 80.2118785],
  [13.0507509, 80.2117616],
  [13.0507891, 80.2113836],
  [13.0498813, 80.2113111],
];

/** Only show the floating card closer than a 20 m standard map scale. */
export function isSkywalkCardScale(scaleMeters: number): boolean {
  return Number.isFinite(scaleMeters) && scaleMeters > 0 && scaleMeters < 20;
}

export function usesVadapalaniSkywalk(change: { stationId: string; fromLine: string; toLine: string }): boolean {
  return change.stationId === "vadapalani" &&
    ((change.fromLine === "yellow" && ["green", "blue", "inter"].includes(change.toLine)) ||
      (change.toLine === "yellow" && ["green", "blue", "inter"].includes(change.fromLine)));
}