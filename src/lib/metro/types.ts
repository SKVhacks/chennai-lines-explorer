export type LineId = "blue" | "green" | "inter";

export type Lang = "en" | "ta";

export interface Localized {
  en: string;
  ta: string;
}

export interface Station {
  id: string;
  code: string;
  name: Localized;
  lat: number;
  lng: number;
  lines: LineId[];
  interchange?: boolean;
}

/** Direction 0 = forward along the ordered station list, 1 = reverse. */
export type DirectionIndex = 0 | 1;

export interface MetroLine {
  id: LineId;
  name: Localized;
  /** Design token name used for the line colour. */
  colorVar: string;
  hex: string;
  /** Ordered station ids from terminus A to terminus B. */
  stations: string[];
  /** Travel time in seconds for segment i -> i + 1 (length = stations.length - 1). */
  segmentSeconds: number[];
  /** Dwell time at each intermediate station, seconds. */
  dwellSeconds: number;
  service: ServiceSpec;
}

export interface ServiceWindow {
  /** Minutes from midnight. */
  fromMin: number;
  toMin: number;
  /** Headway in minutes during this window. */
  headwayMin: number;
}

export interface ServiceSpec {
  /** First departure from each terminus, minutes from midnight. */
  firstDepartureMin: number;
  /** Last departure from each terminus, minutes from midnight. */
  lastDepartureMin: number;
  weekday: ServiceWindow[];
  sunday: ServiceWindow[];
}

export interface ActiveTrain {
  id: string;
  line: LineId;
  direction: DirectionIndex;
  /** Departure time from the origin terminus, minutes from midnight. */
  departureMin: number;
  /** Index of the station the train has most recently left. */
  fromIndex: number;
  toIndex: number;
  /** 0..1 progress between fromIndex and toIndex. */
  progress: number;
  atStation: boolean;
  lat: number;
  lng: number;
  bearing: number;
  destinationId: string;
  /** Station the train is heading to next. */
  nextStationId: string;
  /** Station the train most recently left (or is standing at). */
  currentStationId: string;
}

export interface Arrival {
  line: LineId;
  direction: DirectionIndex;
  destinationId: string;
  /** Minutes from midnight when the train reaches this station. */
  timeMin: number;
  /** Seconds from now. */
  etaSeconds: number;
}

export interface JourneyLeg {
  line: LineId;
  fromId: string;
  toId: string;
  boardMin: number;
  alightMin: number;
  stops: number;
  direction: DirectionIndex;
}

export interface JourneyPlan {
  legs: JourneyLeg[];
  totalMinutes: number;
  departMin: number;
  arriveMin: number;
}
