import { Accessibility, Banknote, Baby, Droplet, Toilet, type LucideIcon } from "lucide-react";
import { STATION_FACILITIES, type StationFacility } from "./facilities.generated";
import type { Localized } from "./types";

interface FacilityMeta {
  icon: LucideIcon;
  label: Localized;
}

/** Facilities shown in the station card, in display order. */
export const FACILITY_META: Record<string, FacilityMeta> = {
  feedingRoom: { icon: Baby, label: { en: "Feeding room", ta: "பாலூட்டும் அறை" } },
  wheelChair: { icon: Accessibility, label: { en: "Wheel chair", ta: "சக்கர நாற்காலி" } },
  drinkingWater: { icon: Droplet, label: { en: "Drinking water", ta: "குடிநீர்" } },
  atm: { icon: Banknote, label: { en: "ATM", ta: "ஏடிஎம்" } },
  restRoom: { icon: Toilet, label: { en: "Rest room", ta: "கழிவறை" } },
};

const FACILITY_ORDER = Object.keys(FACILITY_META);
const ALLOWED_KEYS = new Set(FACILITY_ORDER);

export interface ResolvedFacility extends StationFacility {
  meta: FacilityMeta;
}

/** Facilities the official CMRL page lists as available for this station. */
export function stationFacilities(stationId: string): ResolvedFacility[] {
  const list = STATION_FACILITIES[stationId] ?? [];
  return list
    .filter((f) => ALLOWED_KEYS.has(f.key))
    .map((f) => ({ ...f, meta: FACILITY_META[f.key]! }))
    .sort((a, b) => FACILITY_ORDER.indexOf(a.key) - FACILITY_ORDER.indexOf(b.key));
}
