import type { MetroLine, Station } from "./types";

/**
 * Community-maintained dataset for Chennai Metro (CMRL) Phase 1.
 *
 * Coordinates are approximate station locations; timings are derived from the
 * CMRL published timetable (first/last train + headways) and typical
 * station-to-station running times. Corrections are welcome — this file is the
 * single source of truth for the whole app.
 */
export const DATA_SOURCE_NOTE = {
  source: "CMRL published timetable (chennaimetrorail.org)",
  lastUpdated: "2026-08",
};

const s = (
  id: string,
  code: string,
  en: string,
  ta: string,
  lat: number,
  lng: number,
  lines: MetroLine["id"][],
  interchange = false,
): Station => ({ id, code, name: { en, ta }, lat, lng, lines, interchange });

export const STATIONS: Station[] = [
  // Blue line (north to south)
  s("wimco-depot", "WND", "Wimco Nagar Depot", "விம்கோ நகர் டிப்போ", 13.19, 80.305, ["blue"]),
  s("wimco-nagar", "WMN", "Wimco Nagar", "விம்கோ நகர்", 13.1855, 80.304, ["blue"]),
  s("thiruvottiyur", "TVR", "Thiruvottiyur", "திருவொற்றியூர்", 13.17, 80.302, ["blue"]),
  s(
    "thiruvottiyur-theradi",
    "TVT",
    "Thiruvottiyur Theradi",
    "திருவொற்றியூர் தேரடி",
    13.162,
    80.301,
    ["blue"],
  ),
  s("kaladipet", "KLP", "Kaladipet", "காளடிப்பேட்டை", 13.153, 80.299, ["blue"]),
  s("tollgate", "TLG", "Tollgate", "டோல்கேட்", 13.142, 80.296, ["blue"]),
  s("new-washermenpet", "NWP", "New Washermenpet", "புதிய வண்ணாரப்பேட்டை", 13.122, 80.286, [
    "blue",
  ]),
  s(
    "theagaraya-college",
    "STC",
    "Sir Theagaraya College",
    "சர் தியாகராய கல்லூரி",
    13.115,
    80.283,
    ["blue"],
  ),
  s("washermenpet", "WSP", "Washermenpet", "வண்ணாரப்பேட்டை", 13.109, 80.287, ["blue"]),
  s("mannadi", "MND", "Mannadi", "மண்ணடி", 13.0975, 80.287, ["blue"]),
  s("high-court", "HCT", "High Court", "உயர் நீதிமன்றம்", 13.091, 80.287, ["blue"]),
  s(
    "chennai-central",
    "MGR",
    "Puratchi Thalaivar Dr. M.G.R. Central",
    "புரட்சித் தலைவர் டாக்டர் எம்.ஜி.ஆர். சென்ட்ரல்",
    13.0827,
    80.2757,
    ["blue", "green"],
    true,
  ),
  s("government-estate", "GVE", "Government Estate", "அரசு தோட்டம்", 13.0705, 80.272, ["blue"]),
  s("lic", "LIC", "LIC", "எல்.ஐ.சி.", 13.064, 80.2705, ["blue"]),
  s("thousand-lights", "TLS", "Thousand Lights", "ஆயிரம் விளக்கு", 13.058, 80.256, ["blue"]),
  s("ag-dms", "AGD", "AG-DMS", "ஏ.ஜி.-டி.எம்.எஸ்.", 13.0475, 80.251, ["blue"]),
  s("teynampet", "TYP", "Teynampet", "தேனாம்பேட்டை", 13.041, 80.249, ["blue"]),
  s("nandanam", "NDM", "Nandanam", "நந்தனம்", 13.033, 80.245, ["blue"]),
  s("saidapet", "SDP", "Saidapet", "சைதாப்பேட்டை", 13.022, 80.223, ["blue"]),
  s("little-mount", "LMT", "Little Mount", "சின்னமலை", 13.011, 80.22, ["blue"]),
  s("guindy", "GDY", "Guindy", "கிண்டி", 13.008, 80.22, ["blue"]),
  s("alandur", "ALD", "Alandur", "ஆலந்தூர்", 13.0035, 80.201, ["blue", "green"], true),
  s("nanganallur-road", "NGR", "Nanganallur Road", "நங்கநல்லூர் சாலை", 12.993, 80.19, ["blue"]),
  s("meenambakkam", "MBM", "Meenambakkam", "மீனம்பாக்கம்", 12.988, 80.178, ["blue"]),
  s("airport", "APT", "Chennai Airport", "சென்னை விமான நிலையம்", 12.9815, 80.162, ["blue"]),

  // Green line (Central to St. Thomas Mount)
  s("egmore", "EGM", "Egmore", "எழும்பூர்", 13.0785, 80.261, ["green"]),
  s("nehru-park", "NPK", "Nehru Park", "நேரு பூங்கா", 13.077, 80.253, ["green"]),
  s(
    "kilpauk-medical",
    "KMC",
    "Kilpauk Medical College",
    "கீழ்ப்பாக்கம் மருத்துவக் கல்லூரி",
    13.079,
    80.244,
    ["green"],
  ),
  s(
    "pachaiyappas-college",
    "PCC",
    "Pachaiyappa's College",
    "பச்சையப்பன் கல்லூரி",
    13.08,
    80.236,
    ["green"],
  ),
  s("shenoy-nagar", "SNR", "Shenoy Nagar", "ஷெனாய் நகர்", 13.079, 80.229, ["green"]),
  s("anna-nagar-east", "ANE", "Anna Nagar East", "அண்ணா நகர் கிழக்கு", 13.085, 80.22, ["green"]),
  s("anna-nagar-tower", "ANT", "Anna Nagar Tower", "அண்ணா நகர் கோபுரம்", 13.084, 80.212, [
    "green",
  ]),
  s("thirumangalam", "TMG", "Thirumangalam", "திருமங்கலம்", 13.082, 80.201, ["green"]),
  s("koyambedu", "KYB", "Koyambedu", "கோயம்பேடு", 13.07, 80.195, ["green"]),
  s("cmbt", "CMB", "Puratchi Thalaivi Dr. J. Jayalalithaa CMBT", "சி.எம்.பி.டி.", 13.066, 80.193, [
    "green",
  ]),
  s("arumbakkam", "ABM", "Arumbakkam", "அரும்பாக்கம்", 13.07, 80.21, ["green"]),
  s("vadapalani", "VDP", "Vadapalani", "வடபழனி", 13.051, 80.212, ["green"]),
  s("ashok-nagar", "ASN", "Ashok Nagar", "அசோக் நகர்", 13.037, 80.211, ["green"]),
  s("ekkattuthangal", "EKT", "Ekkattuthangal", "எக்காட்டுத்தாங்கல்", 13.018, 80.205, ["green"]),
  s("st-thomas-mount", "STM", "St. Thomas Mount", "பரங்கிமலை", 12.998, 80.197, ["green"]),
];

export const STATION_BY_ID: Record<string, Station> = Object.fromEntries(
  STATIONS.map((station) => [station.id, station]),
);

const BLUE_ORDER = [
  "wimco-depot",
  "wimco-nagar",
  "thiruvottiyur",
  "thiruvottiyur-theradi",
  "kaladipet",
  "tollgate",
  "new-washermenpet",
  "theagaraya-college",
  "washermenpet",
  "mannadi",
  "high-court",
  "chennai-central",
  "government-estate",
  "lic",
  "thousand-lights",
  "ag-dms",
  "teynampet",
  "nandanam",
  "saidapet",
  "little-mount",
  "guindy",
  "alandur",
  "nanganallur-road",
  "meenambakkam",
  "airport",
];

const GREEN_ORDER = [
  "chennai-central",
  "egmore",
  "nehru-park",
  "kilpauk-medical",
  "pachaiyappas-college",
  "shenoy-nagar",
  "anna-nagar-east",
  "anna-nagar-tower",
  "thirumangalam",
  "koyambedu",
  "cmbt",
  "arumbakkam",
  "vadapalani",
  "ashok-nagar",
  "ekkattuthangal",
  "alandur",
  "st-thomas-mount",
];

/** ~105s per segment with a few longer stretches. */
const blueSegments = [
  105, 120, 100, 110, 120, 150, 100, 105, 110, 100, 140, 120, 100, 150, 130, 100, 110, 160, 120,
  100, 150, 130, 130, 150,
];
const greenSegments = [
  140, 110, 120, 110, 110, 120, 110, 130, 130, 100, 130, 170, 140, 160, 150, 120,
];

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
    stations: BLUE_ORDER,
    segmentSeconds: blueSegments,
    dwellSeconds: 30,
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
    stations: GREEN_ORDER,
    segmentSeconds: greenSegments,
    dwellSeconds: 30,
    service: {
      firstDepartureMin: 4 * 60 + 45,
      lastDepartureMin: 22 * 60 + 40,
      weekday,
      sunday,
    },
  },
];

export const LINE_BY_ID: Record<string, MetroLine> = Object.fromEntries(
  LINES.map((line) => [line.id, line]),
);

export const INTERCHANGES = ["chennai-central", "alandur"];

export function lineStations(lineId: string) {
  return LINE_BY_ID[lineId]!.stations.map((id) => STATION_BY_ID[id]!);
}

export function linePath(lineId: string): [number, number][] {
  return lineStations(lineId).map((station) => [station.lat, station.lng]);
}
