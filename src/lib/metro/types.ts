export type LineId = "blue" | "green" | "yellow" | "inter";
export type DisplayLineId = LineId;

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
  lines: DisplayLineId[];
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
  service: ServiceSpec;
}

export interface ServiceSpec {
  /** First departure of the day, minutes from midnight. */
  firstDepartureMin: number;
  /** Last departure of the day, minutes from midnight. */
  lastDepartureMin: number;
}

export interface ActiveTrain {
  id: string;
  /** Current scheduled trip; id remains stable through simulated turnarounds. */
  runId: string;
  waitingForDeparture: boolean;
  line: LineId;
  /** Corridor the train is physically on right now (differs on inter-corridor runs). */
  currentLine: LineId;
  /** True when the run switches corridor at the interchange. */
  interCorridor: boolean;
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
  /** Platform number at the current station, when known. */
  platform: number | null;
}

export interface Arrival {
  line: LineId;
  /** Corridor the train is on when it reaches its destination. */
  destinationLine: Exclude<LineId, "inter">;
  direction: DirectionIndex;
  destinationId: string;
  /** Minutes from midnight when the train reaches this station. */
  timeMin: number;
  /** Seconds from now. */
  etaSeconds: number;
  /** Boarding platform at this station, when known. */
  platform: number | null;
  /** True when the run switches corridor at the interchange. */
  interCorridor: boolean;
}

export interface JourneyLeg {
  line: LineId;
  fromId: string;
  toId: string;
  boardMin: number;
  alightMin: number;
  stops: number;
  direction: DirectionIndex;
  /** Boarding platform at fromId, when known. */
  platform: number | null;
  /** Terminus of the boarded train (may be short of the corridor end). */
  destinationId: string;
  /** Every stop this leg calls at, in travel order, with scheduled times. */
  path?: { stationId: string; timeMin: number }[];
}

export interface JourneyPlan {
  legs: JourneyLeg[];
  totalMinutes: number;
  departMin: number;
  arriveMin: number;
}
