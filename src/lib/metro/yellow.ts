import type { Station } from "./types";
import { YELLOW_OSM_PATH, YELLOW_OSM_STOPS } from "./yellow-network.generated";

/** Corridor 4 station order: CMRL Phase II map (2025).
 * Track geometry: OpenStreetMap route 12824987 plus connected construction ways.
 * Station coordinates: OSM stop positions where available; eastern locality
 * positions remain approximate. Display data only; the operated section and
 * its CMRL timetable live in yellow-service.ts.
 */
export const YELLOW_SOURCE = "https://chennaimetrorail.org/wp-content/uploads/2025/03/Phase-II-Map-Updated-Map-PHASE-2.pdf";
const STATION_DEFINITIONS: Station[] = [
  {"id": "lighthouse", "code": "Y01", "name": {"en": "Lighthouse", "ta": "கலங்கரை விளக்கம்"}, "lat": 13.0417, "lng": 80.2797, "lines": ["yellow"], "interchange": false},
  {"id": "kutchery-road", "code": "Y02", "name": {"en": "Kutchery Road", "ta": "கச்சேரி சாலை"}, "lat": 13.03451, "lng": 80.27276, "lines": ["yellow"], "interchange": false},
  {"id": "thirumayilai", "code": "Y03", "name": {"en": "Thirumayilai", "ta": "திருமயிலை"}, "lat": 13.0368, "lng": 80.2676, "lines": ["yellow"], "interchange": false},
  {"id": "alwarpet", "code": "Y04", "name": {"en": "Alwarpet", "ta": "ஆழ்வார்பேட்டை"}, "lat": 13.0381, "lng": 80.2599, "lines": ["yellow"], "interchange": false},
  {"id": "bharathidasan-road", "code": "Y05", "name": {"en": "Bharathidasan Road", "ta": "பாரதிதாசன் சாலை"}, "lat": 13.0354, "lng": 80.2547, "lines": ["yellow"], "interchange": false},
  {"id": "boat-club", "code": "Y06", "name": {"en": "Boat Club", "ta": "படகு குழாம்"}, "lat": 13.0291, "lng": 80.2481, "lines": ["yellow"], "interchange": false},
  {"id": "nandanam", "code": "Y07", "name": {"en": "Nandanam", "ta": "நந்தனம்"}, "lat": 13.031681, "lng": 80.241193, "lines": ["yellow"], "interchange": true},
  {"id": "panagal-park", "code": "Y08", "name": {"en": "Panagal Park", "ta": "பனகல் பூங்கா"}, "lat": 13.04076, "lng": 80.23336, "lines": ["yellow"], "interchange": false},
  {"id": "kodambakkam", "code": "Y09", "name": {"en": "Kodambakkam", "ta": "கோடம்பாக்கம்"}, "lat": 13.05251, "lng": 80.23121, "lines": ["yellow"], "interchange": false},
  {"id": "kodambakkam-powerhouse", "code": "Y10", "name": {"en": "Kodambakkam Powerhouse", "ta": "கோடம்பாக்கம் பவர்ஹவுஸ்"}, "lat": 13.0523, "lng": 80.2217, "lines": ["yellow"], "interchange": false},
  {"id": "vadapalani", "code": "Y11", "name": {"en": "Vadapalani", "ta": "வடபழனி"}, "lat": 13.050927, "lng": 80.212087, "lines": ["yellow"], "interchange": true},
  {"id": "saligramam", "code": "Y12", "name": {"en": "Saligramam", "ta": "சாலிகிராமம்"}, "lat": 13.0497, "lng": 80.2013, "lines": ["yellow"], "interchange": false},
  {"id": "virugambakkam-south", "code": "Y13", "name": {"en": "Virugambakkam South", "ta": "விருகம்பாக்கம் தெற்கு"}, "lat": 13.0478, "lng": 80.1938, "lines": ["yellow"], "interchange": false},
  {"id": "alwarthirunagar", "code": "Y14", "name": {"en": "Alwarthirunagar", "ta": "ஆழ்வார்திருநகர்"}, "lat": 13.0456, "lng": 80.1847, "lines": ["yellow"], "interchange": false},
  {"id": "valasaravakkam", "code": "Y15", "name": {"en": "Valasaravakkam", "ta": "வளசரவாக்கம்"}, "lat": 13.0434, "lng": 80.1778, "lines": ["yellow"], "interchange": false},
  {"id": "karambakkam", "code": "Y16", "name": {"en": "Karambakkam", "ta": "காரம்பாக்கம்"}, "lat": 13.0415, "lng": 80.1706, "lines": ["yellow"], "interchange": false},
  {"id": "alapakkam", "code": "Y17", "name": {"en": "Alapakkam", "ta": "ஆலப்பாக்கம்"}, "lat": 13.0395, "lng": 80.1644, "lines": ["yellow"], "interchange": false},
  {"id": "porur-junction", "code": "Y18", "name": {"en": "Porur Junction", "ta": "போரூர் சந்திப்பு"}, "lat": 13.03587, "lng": 80.15683, "lines": ["yellow"], "interchange": false},
  {"id": "porur-bypass", "code": "Y19", "name": {"en": "Porur Bypass", "ta": "போரூர் புறவழிச்சாலை"}, "lat": 13.0376, "lng": 80.1472, "lines": ["yellow"], "interchange": false},
  {"id": "thelliyaragaram", "code": "Y20", "name": {"en": "Thelliyaragaram", "ta": "தெள்ளியாரகரம்"}, "lat": 13.0385, "lng": 80.1378, "lines": ["yellow"], "interchange": false},
  {"id": "iyyapanthangal", "code": "Y21", "name": {"en": "Iyyapanthangal", "ta": "அய்யப்பன் தாங்கல்"}, "lat": 13.0412, "lng": 80.1282, "lines": ["yellow"], "interchange": false},
  {"id": "kattupakkam", "code": "Y22", "name": {"en": "Kattupakkam", "ta": "காட்டுப்பாக்கம்"}, "lat": 13.0419, "lng": 80.1198, "lines": ["yellow"], "interchange": false},
  {"id": "kumananchavadi", "code": "Y23", "name": {"en": "Kumananchavadi", "ta": "குமணன்சாவடி"}, "lat": 13.0477, "lng": 80.1116, "lines": ["yellow"], "interchange": false},
  {"id": "karayanchavadi", "code": "Y24", "name": {"en": "Karayanchavadi", "ta": "கரையான்சாவடி"}, "lat": 13.0498, "lng": 80.1037, "lines": ["yellow"], "interchange": false},
  {"id": "poonamallee-government-hospital", "code": "Y25", "name": {"en": "Poonamallee Government Hospital", "ta": "பூவிருந்தவல்லி அரசு மருத்துவமனை"}, "lat": 13.0504, "lng": 80.0957, "lines": ["yellow"], "interchange": false},
  {"id": "poonamallee-bus-stand", "code": "Y26", "name": {"en": "Poonamallee Bus Stand", "ta": "பூவிருந்தவல்லி பேருந்து நிலையம்"}, "lat": 13.0487, "lng": 80.0874, "lines": ["yellow"], "interchange": false},
  {"id": "poonamallee-bypass", "code": "Y27", "name": {"en": "Poonamallee Bypass", "ta": "பூவிருந்தவல்லி புறவழிச்சாலை"}, "lat": 13.0575, "lng": 80.0794, "lines": ["yellow"], "interchange": false},
];

export const YELLOW_STATIONS: Station[] = STATION_DEFINITIONS.map((station) => {
  const position = YELLOW_OSM_STOPS[station.id];
  return position ? { ...station, lat: position[0], lng: position[1] } : station;
});

export const YELLOW_PATH: [number, number][] = YELLOW_OSM_PATH;

/** Index of the track point closest to a Yellow Line station. */
export function yellowPathIndex(stationId: string): number {
  const station = YELLOW_STATIONS.find((item) => item.id === stationId);
  if (!station) throw new Error(`Missing Yellow Line station: ${stationId}`);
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
