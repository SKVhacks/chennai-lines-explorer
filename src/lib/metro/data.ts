import type { MetroLine, Station } from "./types";

/**
 * Community-maintained dataset for Chennai Metro (CMRL) Phase 1.
 *
 * Station coordinates are real station locations. The track alignment between
 * stations is traced with intermediate waypoints so the drawn route follows the
 * actual curves of the corridor instead of straight station-to-station lines.
 * Timings are derived from the CMRL published timetable (first/last train +
 * headways) with typical station-to-station running times.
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
  s("wimco-depot", "WND", "Wimco Nagar Depot", "விம்கோ நகர் டிப்போ", 13.1932, 80.3113, ["blue"]),
  s("wimco-nagar", "WMN", "Wimco Nagar", "விம்கோ நகர்", 13.1866, 80.306, ["blue"]),
  s("thiruvottiyur", "TVR", "Thiruvottiyur", "திருவொற்றியூர்", 13.1717, 80.3013, ["blue"]),
  s(
    "thiruvottiyur-theradi",
    "TVT",
    "Thiruvottiyur Theradi",
    "திருவொற்றியூர் தேரடி",
    13.1613,
    80.2996,
    ["blue"],
  ),
  s("kaladipet", "KLP", "Kaladipet", "காளடிப்பேட்டை", 13.1524, 80.2956, ["blue"]),
  s("tollgate", "TLG", "Tollgate", "டோல்கேட்", 13.1425, 80.2905, ["blue"]),
  s("new-washermenpet", "NWP", "New Washermenpet", "புதிய வண்ணாரப்பேட்டை", 13.1213, 80.2836, [
    "blue",
  ]),
  s(
    "theagaraya-college",
    "STC",
    "Sir Theagaraya College",
    "சர் தியாகராய கல்லூரி",
    13.1155,
    80.2812,
    ["blue"],
  ),
  s("washermenpet", "WSP", "Washermenpet", "வண்ணாரப்பேட்டை", 13.1096, 80.285, ["blue"]),
  s("mannadi", "MND", "Mannadi", "மண்ணடி", 13.0958, 80.2871, ["blue"]),
  s("high-court", "HCT", "High Court", "உயர் நீதிமன்றம்", 13.0891, 80.2879, ["blue"]),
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
  s("government-estate", "GVE", "Government Estate", "அரசு தோட்டம்", 13.0699, 80.2725, ["blue"]),
  s("lic", "LIC", "LIC", "எல்.ஐ.சி.", 13.0637, 80.2683, ["blue"]),
  s("thousand-lights", "TLS", "Thousand Lights", "ஆயிரம் விளக்கு", 13.0555, 80.2529, ["blue"]),
  s("ag-dms", "AGD", "AG-DMS", "ஏ.ஜி.-டி.எம்.எஸ்.", 13.0463, 80.2496, ["blue"]),
  s("teynampet", "TYP", "Teynampet", "தேனாம்பேட்டை", 13.0417, 80.2478, ["blue"]),
  s("nandanam", "NDM", "Nandanam", "நந்தனம்", 13.0327, 80.2422, ["blue"]),
  s("saidapet", "SDP", "Saidapet", "சைதாப்பேட்டை", 13.023, 80.2246, ["blue"]),
  s("little-mount", "LMT", "Little Mount", "சின்னமலை", 13.0126, 80.22, ["blue"]),
  s("guindy", "GDY", "Guindy", "கிண்டி", 13.0088, 80.2205, ["blue"]),
  s("alandur", "ALD", "Alandur", "ஆலந்தூர்", 13.0033, 80.202, ["blue", "green"], true),
  s("nanganallur-road", "NGR", "Nanganallur Road", "நங்கநல்லூர் சாலை", 12.9924, 80.1911, ["blue"]),
  s("meenambakkam", "MBM", "Meenambakkam", "மீனம்பாக்கம்", 12.9835, 80.1743, ["blue"]),
  s("airport", "APT", "Chennai Airport", "சென்னை விமான நிலையம்", 12.9814, 80.1621, ["blue"]),

  // Green line (Central to St. Thomas Mount)
  s("egmore", "EGM", "Egmore", "எழும்பூர்", 13.0786, 80.2617, ["green"]),
  s("nehru-park", "NPK", "Nehru Park", "நேரு பூங்கா", 13.0776, 80.2531, ["green"]),
  s(
    "kilpauk-medical",
    "KMC",
    "Kilpauk Medical College",
    "கீழ்ப்பாக்கம் மருத்துவக் கல்லூரி",
    13.0795,
    80.2436,
    ["green"],
  ),
  s(
    "pachaiyappas-college",
    "PCC",
    "Pachaiyappa's College",
    "பச்சையப்பன் கல்லூரி",
    13.0805,
    80.235,
    ["green"],
  ),
  s("shenoy-nagar", "SNR", "Shenoy Nagar", "ஷெனாய் நகர்", 13.081, 80.226, ["green"]),
  s("anna-nagar-east", "ANE", "Anna Nagar East", "அண்ணா நகர் கிழக்கு", 13.0849, 80.2201, ["green"]),
  s("anna-nagar-tower", "ANT", "Anna Nagar Tower", "அண்ணா நகர் கோபுரம்", 13.0855, 80.2112, [
    "green",
  ]),
  s("thirumangalam", "TMG", "Thirumangalam", "திருமங்கலம்", 13.0854, 80.2015, ["green"]),
  s("koyambedu", "KYB", "Koyambedu", "கோயம்பேடு", 13.0694, 80.1946, ["green"]),
  s("cmbt", "CMB", "Puratchi Thalaivi Dr. J. Jayalalithaa CMBT", "சி.எம்.பி.டி.", 13.068, 80.1953, [
    "green",
  ]),
  s("arumbakkam", "ABM", "Arumbakkam", "அரும்பாக்கம்", 13.0716, 80.2094, ["green"]),
  s("vadapalani", "VDP", "Vadapalani", "வடபழனி", 13.051, 80.2124, ["green"]),
  s("ashok-nagar", "ASN", "Ashok Nagar", "அசோக் நகர்", 13.0372, 80.2115, ["green"]),
  s("ekkattuthangal", "EKT", "Ekkattuthangal", "எக்காட்டுத்தாங்கல்", 13.0183, 80.205, ["green"]),
  s("st-thomas-mount", "STM", "St. Thomas Mount", "பரங்கிமலை", 12.9976, 80.1971, ["green"]),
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

/**
 * Intermediate track waypoints, keyed by "fromStationId>toStationId" in the
 * forward direction of the line's station order. These trace the real corridor
 * (road alignment / viaduct curves) so the map matches the actual route.
 */
const WAYPOINTS: Record<string, [number, number][]> = {
  // Blue line — Thiruvottiyur High Road corridor
  "wimco-depot>wimco-nagar": [[13.1905, 80.3086]],
  "wimco-nagar>thiruvottiyur": [
    [13.1825, 80.3041],
    [13.1772, 80.3027],
  ],
  "thiruvottiyur>thiruvottiyur-theradi": [[13.1668, 80.3006]],
  "thiruvottiyur-theradi>kaladipet": [[13.1566, 80.2978]],
  "kaladipet>tollgate": [[13.1474, 80.2932]],
  "tollgate>new-washermenpet": [
    [13.1355, 80.2889],
    [13.1281, 80.2864],
  ],
  "new-washermenpet>theagaraya-college": [[13.1184, 80.2822]],
  "theagaraya-college>washermenpet": [[13.1122, 80.2828]],
  "washermenpet>mannadi": [
    [13.1043, 80.2866],
    [13.0996, 80.2874],
  ],
  "mannadi>high-court": [[13.0921, 80.2878]],
  // Bend west from the High Court / Parry's area into Central
  "high-court>chennai-central": [
    [13.0865, 80.2871],
    [13.0846, 80.2822],
  ],
  // Down Anna Salai
  "chennai-central>government-estate": [
    [13.0793, 80.2743],
    [13.0748, 80.2731],
  ],
  "government-estate>lic": [[13.0665, 80.2703]],
  "lic>thousand-lights": [
    [13.0605, 80.2632],
    [13.0576, 80.2568],
  ],
  "thousand-lights>ag-dms": [[13.0506, 80.251]],
  "ag-dms>teynampet": [[13.0439, 80.2487]],
  "teynampet>nandanam": [[13.0371, 80.2449]],
  "nandanam>saidapet": [
    [13.0288, 80.2364],
    [13.0252, 80.2286],
  ],
  "saidapet>little-mount": [[13.0175, 80.2213]],
  "little-mount>guindy": [[13.0105, 80.2204]],
  // Turn west along the GST / Alandur alignment
  "guindy>alandur": [
    [13.0075, 80.2148],
    [13.0048, 80.2065],
  ],
  "alandur>nanganallur-road": [[12.9975, 80.1967]],
  "nanganallur-road>meenambakkam": [
    [12.9884, 80.1855],
    [12.9848, 80.1793],
  ],
  "meenambakkam>airport": [[12.982, 80.1688]],

  // Green line — Poonamallee High Road / Anna Nagar / 100 Feet Road
  "chennai-central>egmore": [
    [13.0818, 80.2712],
    [13.0798, 80.2661],
  ],
  "egmore>nehru-park": [[13.0779, 80.2573]],
  "nehru-park>kilpauk-medical": [[13.0787, 80.2483]],
  "kilpauk-medical>pachaiyappas-college": [[13.0801, 80.2392]],
  "pachaiyappas-college>shenoy-nagar": [[13.0808, 80.2305]],
  "shenoy-nagar>anna-nagar-east": [
    [13.0821, 80.2231],
    [13.0838, 80.221],
  ],
  "anna-nagar-east>anna-nagar-tower": [[13.0854, 80.2157]],
  "anna-nagar-tower>thirumangalam": [[13.0857, 80.2064]],
  // Curve south down to the Koyambedu / CMBT area
  "thirumangalam>koyambedu": [
    [13.0838, 80.1972],
    [13.0776, 80.1952],
  ],
  "koyambedu>cmbt": [[13.0687, 80.1947]],
  // Loop back east along the 100 Feet Road viaduct
  "cmbt>arumbakkam": [
    [13.0692, 80.2004],
    [13.0712, 80.2054],
  ],
  "arumbakkam>vadapalani": [
    [13.0637, 80.2107],
    [13.0567, 80.2119],
  ],
  "vadapalani>ashok-nagar": [[13.0441, 80.2121]],
  "ashok-nagar>ekkattuthangal": [
    [13.0295, 80.2103],
    [13.0231, 80.2072],
  ],
  "ekkattuthangal>alandur": [[13.0106, 80.2035]],
  "alandur>st-thomas-mount": [[13.0006, 80.1996]],
};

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

/** Full track geometry for one forward segment, station -> station, inclusive. */
export function segmentGeometry(lineId: string, index: number): [number, number][] {
  const ids = LINE_BY_ID[lineId]!.stations;
  const from = STATION_BY_ID[ids[index]!]!;
  const to = STATION_BY_ID[ids[index + 1]!]!;
  const mid = WAYPOINTS[`${from.id}>${to.id}`] ?? [];
  return [[from.lat, from.lng], ...mid, [to.lat, to.lng]];
}

/** Full drawn path of a line, following the real alignment. */
export function linePath(lineId: string): [number, number][] {
  const ids = LINE_BY_ID[lineId]!.stations;
  const out: [number, number][] = [];
  for (let i = 0; i < ids.length - 1; i++) {
    const seg = segmentGeometry(lineId, i);
    out.push(...(i === 0 ? seg : seg.slice(1)));
  }
  return out;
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
