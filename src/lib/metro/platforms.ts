/**
 * Platform numbers as displayed on CMRL station signage / app (captured from
 * station screenshots). Keyed by station id, then by the terminus a train is
 * heading towards. Stations without an entry fall back to the network-wide
 * pattern: platform 1 towards Airport / St. Thomas Mount, platform 2 towards
 * Wimco Nagar Depot / Central.
 */
export type TowardsId = "airport" | "wimco-depot" | "st-thomas-mount" | "chennai-central";

const DEFAULTS: Record<TowardsId, number> = {
  airport: 1,
  "st-thomas-mount": 1,
  "wimco-depot": 2,
  "chennai-central": 2,
};

const PLATFORMS: Record<string, Partial<Record<TowardsId, number>>> = {
  "wimco-depot": { airport: 1 },
  "wimco-nagar": { airport: 1, "wimco-depot": 2 },
  guindy: { airport: 1, "wimco-depot": 2 },
  "government-estate": { airport: 1, "wimco-depot": 2 },
  meenambakkam: { airport: 1, "wimco-depot": 2 },
  "nanganallur-road": { airport: 1, "wimco-depot": 2 },
  airport: { "wimco-depot": 1, "chennai-central": 2 },
  egmore: { "st-thomas-mount": 1, "chennai-central": 2 },
  ekkattuthangal: { "st-thomas-mount": 1, airport: 1, "chennai-central": 2 },
  "st-thomas-mount": { "chennai-central": 1 },
  "chennai-central": { "st-thomas-mount": 1, airport: 5, "wimco-depot": 6 },
  alandur: {
    airport: 1,
    "wimco-depot": 2,
    "st-thomas-mount": 3,
    "chennai-central": 4,
  },
};

/** Platform number for a train at `stationId` heading to `destinationId`. */
export function platformFor(stationId: string, destinationId: string): number | null {
  const towards = (["airport", "wimco-depot", "st-thomas-mount", "chennai-central"] as TowardsId[]).find(
    (id) => id === destinationId,
  );
  if (!towards) return null;
  return PLATFORMS[stationId]?.[towards] ?? DEFAULTS[towards];
}
