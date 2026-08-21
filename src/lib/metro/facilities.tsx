import {
  Accessibility,
  ArrowUpDown,
  Banknote,
  Baby,
  BellRing,
  Cctv,
  CircleParking,
  DoorOpen,
  Droplet,
  Headset,
  HeartPulse,
  Luggage,
  MonitorSmartphone,
  ShieldCheck,
  Store,
  Ticket,
  Toilet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { STATION_FACILITIES, type StationFacility } from "./facilities.generated";
import type { Localized } from "./types";

interface FacilityMeta {
  icon: LucideIcon;
  label: Localized;
}

/** Only the facilities worth surfacing in the station card, in display order. */
export const FACILITY_META: Record<string, FacilityMeta> = {
  feedingRoom: { icon: Baby, label: { en: "Feeding room", ta: "பாலூட்டும் அறை" } },
  restRoom: { icon: Toilet, label: { en: "Rest room", ta: "கழிவறை" } },
  drinkingWater: { icon: Droplet, label: { en: "Drinking water", ta: "குடிநீர்" } },
  atm: { icon: Banknote, label: { en: "ATM", ta: "ஏடிஎம்" } },
  wheelChair: { icon: Accessibility, label: { en: "Wheel chair", ta: "சக்கர நாற்காலி" } },
  accessibleParking: {
    icon: CircleParking,
    label: { en: "Accessible parking", ta: "சிறப்பு வாகன நிறுத்தம்" },
  },
  accessibleCounter: {
    icon: Ticket,
    label: { en: "Accessible counter", ta: "சிறப்பு டிக்கெட் கவுன்டர்" },
  },
  lift: { icon: ArrowUpDown, label: { en: "Lift / escalator", ta: "லிப்ட் / எஸ்கலேட்டர்" } },
  firstAid: { icon: HeartPulse, label: { en: "First aid", ta: "முதலுதவி" } },
  cctv: { icon: Cctv, label: { en: "CCTV", ta: "சிசிடிவி" } },
  security: { icon: ShieldCheck, label: { en: "Security check", ta: "பாதுகாப்பு சோதனை" } },
  pids: { icon: MonitorSmartphone, label: { en: "Info display", ta: "தகவல் திரை" } },
  emergencyExit: { icon: DoorOpen, label: { en: "Emergency exit", ta: "அவசர வழி" } },
  fireAlarm: { icon: BellRing, label: { en: "Fire alarm", ta: "தீ அலாரம்" } },
  evCharging: { icon: Zap, label: { en: "EV charging", ta: "EV சார்ஜிங்" } },
  shops: { icon: Store, label: { en: "Shops", ta: "கடைகள்" } },
  luggageRamp: { icon: Luggage, label: { en: "Luggage ramp", ta: "சாமான் ராம்ப்" } },
  customerCare: { icon: Headset, label: { en: "Customer care", ta: "வாடிக்கையாளர் சேவை" } },
};

export interface ResolvedFacility extends StationFacility {
  meta: FacilityMeta;
}

/** Facilities the official CMRL page lists as available for this station. */
export function stationFacilities(stationId: string): ResolvedFacility[] {
  const list = STATION_FACILITIES[stationId] ?? [];
  return list
    .map((f) => (FACILITY_META[f.key] ? { ...f, meta: FACILITY_META[f.key]! } : null))
    .filter((f): f is ResolvedFacility => f !== null);
}
